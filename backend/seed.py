import asyncio
import os
from datetime import UTC, datetime, timedelta
from pathlib import Path

from dotenv import load_dotenv
from sqlalchemy import func, select

from app.core.security import hash_password
from app.db.session import make_engine, make_session_factory
from app.models.click import Click
from app.models.user import User
from app.repositories import click as click_repository
from app.repositories import link as link_repository

DEMO_USERS = [
    {
        "username": "demo",
        "email": "demo@linkpulse.example",
        "password": "demo12345",
    },
    {
        "username": "association",
        "email": "asso@linkpulse.example",
        "password": "asso12345",
    },
    {
        "username": "createur",
        "email": "createur@linkpulse.example",
        "password": "createur12345",
    },
]

DEMO_LINKS = [
    {
        "owner": "demo@linkpulse.example",
        "code": "campagneete",
        "destination_url": "https://example.com/ete",
        "expires_at": None,
        "max_clicks": None,
        "clicks": 24,
    },
    {
        "owner": "asso@linkpulse.example",
        "code": "soutien2026",
        "destination_url": "https://example.com/don",
        "expires_at": datetime.now(UTC) + timedelta(days=60),
        "max_clicks": 100,
        "clicks": 18,
    },
    {
        "owner": "createur@linkpulse.example",
        "code": "ancienflux",
        "destination_url": "https://example.com/archive",
        "expires_at": datetime.now(UTC) - timedelta(days=10),
        "max_clicks": None,
        "clicks": 7,
    },
]

BROWSERS = ["Chrome", "Firefox", "Safari", "Edge"]
SYSTEMS = ["Windows", "Android", "iOS", "Linux"]
DEVICES = ["desktop", "mobile", "tablet"]
COUNTRIES = ["France", "Belgium", "Morocco", "Canada"]

load_dotenv(Path(__file__).resolve().parent / ".env")


async def seed() -> None:
    use_pgbouncer = os.getenv("DB_USE_PGBOUNCER", "false").lower() == "true"
    engine = make_engine(use_pgbouncer=use_pgbouncer)
    factory = make_session_factory(engine)
    try:
        async with factory() as db:
            users = {}
            for item in DEMO_USERS:
                user = await db.scalar(
                    select(User).where(User.email == item["email"])
                )
                if user is None:
                    user = User(
                        username=item["username"],
                        email=item["email"],
                        hashed_password=hash_password(item["password"]),
                    )
                    db.add(user)
                    await db.flush()
                users[item["email"]] = user

            for item in DEMO_LINKS:
                link = await link_repository.get_by_code(db, item["code"])
                if link is None:
                    link = await link_repository.create(
                        db,
                        user_id=users[item["owner"]].id,
                        code=item["code"],
                        destination_url=item["destination_url"],
                        expires_at=item["expires_at"],
                        max_clicks=item["max_clicks"],
                    )
                    await db.flush()

                existing = int(
                    await db.scalar(
                        select(func.count())
                        .select_from(Click)
                        .where(Click.link_id == link.id)
                    )
                    or 0
                )
                for index in range(existing, item["clicks"]):
                    day_offset = index % 7
                    await click_repository.create_click(
                        db,
                        link_id=link.id,
                        clicked_at=datetime.now(UTC)
                        - timedelta(days=day_offset, hours=index % 12),
                        browser=BROWSERS[index % len(BROWSERS)],
                        os=SYSTEMS[index % len(SYSTEMS)],
                        device_type=DEVICES[index % len(DEVICES)],
                        country=COUNTRIES[index % len(COUNTRIES)],
                        referrer="https://example.com/newsletter",
                    )
                link.click_count = max(link.click_count, item["clicks"])
                await db.flush()

            await db.commit()
    finally:
        await engine.dispose()


if __name__ == "__main__":
    asyncio.run(seed())
