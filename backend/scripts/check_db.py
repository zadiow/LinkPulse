import asyncio
import os
import sys
from pathlib import Path

from dotenv import load_dotenv
from sqlalchemy import text

# Allow running directly as: python scripts/check_db.py
BACKEND_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_DIR))

from app.db.session import make_engine  # noqa: E402

EXPECTED_TABLES = {"users", "short_links", "click_events"}


async def main() -> None:
    load_dotenv(BACKEND_DIR / ".env")

    database_url = os.getenv("DATABASE_URL")
    if not database_url:
        raise SystemExit("DATABASE_URL is not set. Copy backend/.env.example to backend/.env first.")

    use_pgbouncer = os.getenv("DB_USE_PGBOUNCER", "false").lower() == "true"
    engine = make_engine(database_url, use_pgbouncer=use_pgbouncer)

    try:
        async with engine.connect() as conn:
            await conn.execute(text("SELECT 1"))
            result = await conn.execute(
                text(
                    "SELECT tablename FROM pg_tables "
                    "WHERE schemaname = 'public'"
                )
            )
            found = {row[0] for row in result.fetchall()}
    finally:
        await engine.dispose()

    missing = sorted(EXPECTED_TABLES - found)
    print("Connection: OK")
    print(f"Found expected tables: {sorted(EXPECTED_TABLES & found)}")
    if missing:
        print(f"Missing tables: {missing} (run supabase/migrations/0001_init.sql first)")
        raise SystemExit(1)


if __name__ == "__main__":
    asyncio.run(main())
