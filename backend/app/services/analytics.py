import asyncio
from collections.abc import Callable
from ipaddress import ip_address
from typing import Any

import httpx
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker
from user_agents import parse as parse_agent

from app.core.cache import TTLCache
from app.core.config import settings
from app.models.click import Click
from app.models.user import User
from app.repositories import click as click_repository
from app.repositories import link as link_repository
from app.services import link as link_service

GeoFetcher = Callable[[str], dict[str, Any] | None]

geo_cache = TTLCache(ttl_seconds=settings.GEO_CACHE_TTL_SECONDS)


def short_url(code: str) -> str:
    return f"{settings.PUBLIC_BASE_URL.rstrip('/')}/{code}"


def parse_user_agent(
    user_agent: str | None,
) -> tuple[str | None, str | None, str | None]:
    if not user_agent:
        return None, None, None
    agent = parse_agent(user_agent)
    browser = agent.browser.family or None
    operating_system = agent.os.family or None
    if agent.is_pc:
        device = "desktop"
    elif agent.is_mobile or agent.is_tablet:
        device = "mobile"
    elif agent.is_bot:
        device = "bot"
    else:
        device = "other"
    return browser, operating_system, device


def fetch_geo(ip: str) -> dict[str, Any] | None:
    response = httpx.get(
        f"https://ipwho.is/{ip}",
        timeout=settings.GEO_TIMEOUT_SECONDS,
    )
    response.raise_for_status()
    payload = response.json()
    if not payload.get("success", True):
        return None
    return {
        "country": payload.get("country"),
        "city": payload.get("city"),
    }


def geolocate(
    ip: str | None,
    *,
    fetcher: GeoFetcher | None = None,
    cache: TTLCache | None = None,
) -> tuple[str | None, str | None]:
    if not ip:
        return None, None
    try:
        ip_address(ip)
    except ValueError:
        return None, None

    store = cache if cache is not None else geo_cache
    cached = store.get(ip)
    if cached is not None:
        return cached

    lookup = fetcher or fetch_geo
    try:
        payload = lookup(ip)
    except (httpx.HTTPError, TimeoutError, ValueError, TypeError):
        payload = None
    country = payload.get("country") if payload else None
    city = payload.get("city") if payload else None
    result = (
        str(country) if country else None,
        str(city) if city else None,
    )
    store.set(ip, result)
    return result


async def record_click(
    code: str,
    user_agent: str | None,
    referrer: str | None,
    ip: str | None,
    session_factory: async_sessionmaker[AsyncSession],
) -> None:
    async with session_factory() as db:
        try:
            link = await link_repository.get_by_code(db, code)
            if link is None:
                return
            browser, operating_system, device = parse_user_agent(user_agent)
            country, city = await asyncio.to_thread(geolocate, ip)
            await click_repository.create_click(
                db,
                link_id=link.id,
                browser=browser,
                os=operating_system,
                device_type=device,
                country=country,
                city=city,
                referrer=referrer[:2048] if referrer else None,
            )
            await db.commit()
        except (SQLAlchemyError, ValueError, TypeError):
            await db.rollback()


def dimension_rows(rows: list[tuple[str, int]]) -> list[dict[str, Any]]:
    return [{"name": name, "count": count} for name, count in rows]


async def get_stats(
    db: AsyncSession,
    code: str,
    user: User,
) -> dict[str, Any]:
    link = await link_service.get_owned_link(db, code, user)
    daily = await click_repository.count_by_day(db, link.id)
    return {
        "link_id": link.id,
        "code": link.code,
        "total_clicks": link.click_count,
        "recorded_clicks": sum(count for _, count in daily),
        "daily": [{"date": day, "clicks": count} for day, count in daily],
        "browsers": dimension_rows(
            await click_repository.count_by_dimension(
                db,
                link.id,
                Click.browser,
            )
        ),
        "operating_systems": dimension_rows(
            await click_repository.count_by_dimension(
                db,
                link.id,
                Click.os,
            )
        ),
        "devices": dimension_rows(
            await click_repository.count_by_dimension(
                db,
                link.id,
                Click.device_type,
            )
        ),
        "countries": dimension_rows(
            await click_repository.count_by_dimension(
                db,
                link.id,
                Click.country,
            )
        ),
    }
