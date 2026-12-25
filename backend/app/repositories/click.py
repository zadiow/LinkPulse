from datetime import datetime
from uuid import UUID

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import InstrumentedAttribute

from app.models.click import Click


async def create_click(
    db: AsyncSession,
    *,
    link_id: UUID,
    clicked_at: datetime | None = None,
    browser: str | None = None,
    os: str | None = None,
    device_type: str | None = None,
    country: str | None = None,
    city: str | None = None,
    referrer: str | None = None,
) -> Click:
    values = {
        "link_id": link_id,
        "browser": browser,
        "os": os,
        "device_type": device_type,
        "country": country,
        "city": city,
        "referrer": referrer,
    }
    if clicked_at is not None:
        values["clicked_at"] = clicked_at
    click = Click(**values)
    db.add(click)
    await db.flush()
    return click


async def count_by_day(
    db: AsyncSession,
    link_id: UUID,
) -> list[tuple[str, int]]:
    day = func.date(Click.clicked_at)
    statement = (
        select(day.label("day"), func.count(Click.id))
        .where(Click.link_id == link_id)
        .group_by(day)
        .order_by(day)
    )
    result = await db.execute(statement)
    return [(str(row[0]), int(row[1])) for row in result]


async def count_by_dimension(
    db: AsyncSession,
    link_id: UUID,
    column: InstrumentedAttribute,
) -> list[tuple[str, int]]:
    statement = (
        select(column, func.count(Click.id))
        .where(Click.link_id == link_id)
        .group_by(column)
        .order_by(func.count(Click.id).desc(), column)
    )
    result = await db.execute(statement)
    return [
        (str(row[0]) if row[0] is not None else "Unknown", int(row[1]))
        for row in result
    ]
