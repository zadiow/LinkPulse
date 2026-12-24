import os
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager
from pathlib import Path
from typing import Annotated

from dotenv import load_dotenv
from fastapi import Depends, FastAPI, HTTPException, Request, status
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import make_engine, make_session_factory

load_dotenv(Path(__file__).resolve().parent.parent / ".env")


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncIterator[None]:
    use_pgbouncer = os.getenv("DB_USE_PGBOUNCER", "false").lower() == "true"
    engine = make_engine(use_pgbouncer=use_pgbouncer)
    app.state.engine = engine
    app.state.session_factory = make_session_factory(engine)
    try:
        yield
    finally:
        await engine.dispose()


app = FastAPI(title="LinkPulse API", version="0.1.0", lifespan=lifespan)


async def get_db(request: Request) -> AsyncIterator[AsyncSession]:
    async with request.app.state.session_factory() as session:
        yield session


@app.get("/api/v1/health", tags=["health"])
async def health_check() -> dict[str, str]:
    """Liveness check (does not query the database)."""
    return {"status": "ok"}


@app.get("/api/v1/health/ready", tags=["health"])
async def readiness_check(db: Annotated[AsyncSession, Depends(get_db)]) -> dict[str, str]:
    """Readiness check verifying Supabase PostgreSQL connectivity."""
    try:
        await db.execute(text("SELECT 1"))
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Database unavailable",
        ) from exc
    return {"status": "ready", "database": "ok"}
