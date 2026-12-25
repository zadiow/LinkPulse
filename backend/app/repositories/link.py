from datetime import datetime
from uuid import UUID

from sqlalchemy import func, or_, select, update
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.short_link import ShortLink


async def get_by_code(db: AsyncSession, code: str) -> ShortLink | None:
    statement = select(ShortLink).where(ShortLink.code == code)
    return await db.scalar(statement)


async def create(
    db: AsyncSession,
    *,
    user_id: UUID,
    code: str,
    destination_url: str,
    expires_at: datetime | None,
    max_clicks: int | None,
) -> ShortLink:
    link = ShortLink(
        user_id=user_id,
        code=code,
        destination_url=destination_url,
        expires_at=expires_at,
        max_clicks=max_clicks,
    )
    db.add(link)
    await db.flush()
    return link


async def list_by_user(
    db: AsyncSession,
    user_id: UUID,
    *,
    skip: int,
    limit: int,
) -> list[ShortLink]:
    statement = (
        select(ShortLink)
        .where(ShortLink.user_id == user_id)
        .order_by(ShortLink.created_at.desc(), ShortLink.id.desc())
        .offset(skip)
        .limit(limit)
    )
    return list((await db.scalars(statement)).all())


async def count_by_user(db: AsyncSession, user_id: UUID) -> int:
    statement = (
        select(func.count())
        .select_from(ShortLink)
        .where(ShortLink.user_id == user_id)
    )
    return int(await db.scalar(statement) or 0)


async def delete(db: AsyncSession, link: ShortLink) -> None:
    await db.delete(link)
    await db.flush()


async def claim_click(
    db: AsyncSession,
    link_id: UUID,
    now: datetime,
) -> bool:
    statement = (
        update(ShortLink)
        .where(
            ShortLink.id == link_id,
            ShortLink.is_active.is_(True),
            or_(
                ShortLink.expires_at.is_(None),
                ShortLink.expires_at > now,
            ),
            or_(
                ShortLink.max_clicks.is_(None),
                ShortLink.click_count < ShortLink.max_clicks,
            ),
        )
        .values(click_count=ShortLink.click_count + 1)
    )
    result = await db.execute(statement)
    return result.rowcount == 1
