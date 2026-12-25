from datetime import UTC, datetime

from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from app.core import base62
from app.core.config import settings
from app.core.link_errors import (
    LinkForbiddenError,
    LinkGoneError,
    LinkNotFoundError,
)
from app.core.link_policy import (
    LinkState,
    as_utc,
    evaluate_link_state,
)
from app.models.short_link import ShortLink
from app.models.user import User
from app.repositories import link as link_repository
from app.schemas.link import ShortLinkCreate, ShortLinkUpdate


async def generate_unique_code(db: AsyncSession) -> str:
    for _ in range(settings.MAX_CODE_GENERATION_ATTEMPTS):
        code = base62.generate_code(settings.SHORT_CODE_LENGTH)
        if await link_repository.get_by_code(db, code) is None:
            return code
    raise RuntimeError("Unable to generate a unique short code.")


async def create_short_link(
    db: AsyncSession,
    user: User,
    data: ShortLinkCreate,
) -> ShortLink:
    if data.code is not None:
        if await link_repository.get_by_code(db, data.code) is not None:
            raise ValueError("Alias is already in use.")
        code = data.code
    else:
        code = await generate_unique_code(db)

    try:
        link = await link_repository.create(
            db,
            user_id=user.id,
            code=code,
            destination_url=data.destination_url,
            expires_at=data.expires_at,
            max_clicks=data.max_clicks,
        )
        await db.commit()
        await db.refresh(link)
        return link
    except IntegrityError:
        await db.rollback()
        raise ValueError("Alias is already in use.") from None
    except Exception:
        await db.rollback()
        raise


async def get_owned_link(
    db: AsyncSession,
    code: str,
    user: User,
) -> ShortLink:
    link = await link_repository.get_by_code(db, code)
    if link is None:
        raise LinkNotFoundError()
    if link.user_id != user.id:
        raise LinkForbiddenError()
    return link


async def list_links(
    db: AsyncSession,
    user: User,
    *,
    skip: int,
    limit: int,
) -> tuple[list[ShortLink], int]:
    links = await link_repository.list_by_user(
        db,
        user.id,
        skip=skip,
        limit=limit,
    )
    total = await link_repository.count_by_user(db, user.id)
    return links, total


async def update_link(
    db: AsyncSession,
    link: ShortLink,
    data: ShortLinkUpdate,
) -> ShortLink:
    fields = data.model_fields_set
    if "destination_url" in fields and data.destination_url is not None:
        link.destination_url = data.destination_url
    if "expires_at" in fields:
        link.expires_at = data.expires_at
    if "max_clicks" in fields:
        link.max_clicks = data.max_clicks
    if "is_active" in fields and data.is_active is not None:
        link.is_active = data.is_active
    await db.commit()
    await db.refresh(link)
    return link


async def delete_link(db: AsyncSession, link: ShortLink) -> None:
    await link_repository.delete(db, link)
    await db.commit()


async def resolve_link(
    db: AsyncSession,
    code: str,
    now: datetime | None = None,
) -> str:
    link = await link_repository.get_by_code(db, code)
    if link is None:
        raise LinkNotFoundError()

    current = as_utc(now or datetime.now(UTC))
    state = evaluate_link_state(
        is_active=link.is_active,
        expires_at=link.expires_at,
        max_clicks=link.max_clicks,
        click_count=link.click_count,
        now=current,
    )
    if state != LinkState.ACTIVE:
        raise LinkGoneError(state)

    if not await link_repository.claim_click(db, link.id, current):
        await db.commit()
        raise LinkGoneError(LinkState.QUOTA_EXCEEDED)

    await db.commit()
    return link.destination_url
