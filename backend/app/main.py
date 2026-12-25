import os
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager
from pathlib import Path
from typing import Annotated

from dotenv import load_dotenv
from fastapi import Depends, FastAPI, HTTPException, Request, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker

from app.core.config import settings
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

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type"],
)


async def get_db(request: Request) -> AsyncIterator[AsyncSession]:
    async with request.app.state.session_factory() as session:
        yield session


def get_session_factory(
    request: Request,
) -> async_sessionmaker[AsyncSession]:
    return request.app.state.session_factory


@app.get("/api/v1/health", tags=["health"])
async def health_check() -> dict[str, str]:
    """Liveness check (does not query the database)."""
    return {"status": "ok"}


@app.get("/api/v1/health/ready", tags=["health"])
async def readiness_check(
    db: Annotated[AsyncSession, Depends(get_db)],
) -> dict[str, str]:
    """Readiness check verifying Supabase PostgreSQL connectivity."""
    try:
        await db.execute(text("SELECT 1"))
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Database unavailable",
        ) from exc
    return {"status": "ready", "database": "ok"}


@app.get("/", tags=["Root"])
async def root() -> dict[str, str]:
    return {
        "message": "Welcome to LinkPulse API",
        "docs": "/docs",
    }


from app.routes import auth as auth_router
from app.routes import health as health_router
from app.routes import links as links_router
from app.routes import redirect as redirect_router

app.include_router(health_router.router)
app.include_router(auth_router.router, prefix="/api/v1")
app.include_router(links_router.router, prefix="/api/v1")
app.include_router(redirect_router.router)
