from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Query, status
from fastapi.responses import Response
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.link_errors import (
    LinkForbiddenError,
    LinkNotFoundError,
)
from app.core.qr import generate_png
from app.main import get_db
from app.models.short_link import ShortLink
from app.models.user import User
from app.routes.deps import get_current_user
from app.schemas.analytics import LinkStatsResponse
from app.schemas.link import (
    LinkListResponse,
    ShortLinkCreate,
    ShortLinkResponse,
    ShortLinkUpdate,
)
from app.services import analytics as analytics_service
from app.services import link as link_service

router = APIRouter(
    prefix="/links",
    tags=["Links"],
)


def to_response(link: ShortLink) -> dict[str, object]:
    return {
        "id": link.id,
        "code": link.code,
        "destination_url": link.destination_url,
        "short_url": analytics_service.short_url(link.code),
        "expires_at": link.expires_at,
        "max_clicks": link.max_clicks,
        "click_count": link.click_count,
        "is_active": link.is_active,
        "created_at": link.created_at,
    }


@router.post(
    "",
    response_model=ShortLinkResponse,
    status_code=status.HTTP_201_CREATED,
)
async def create_link(
    data: ShortLinkCreate,
    db: Annotated[AsyncSession, Depends(get_db)],
    user: Annotated[User, Depends(get_current_user)],
):
    try:
        link = await link_service.create_short_link(db, user, data)
    except ValueError as error:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=str(error),
        ) from error
    return to_response(link)


@router.get("", response_model=LinkListResponse)
async def list_links(
    db: Annotated[AsyncSession, Depends(get_db)],
    user: Annotated[User, Depends(get_current_user)],
    skip: Annotated[int, Query(ge=0)] = 0,
    limit: Annotated[int, Query(ge=1, le=100)] = 20,
):
    links, total = await link_service.list_links(
        db,
        user,
        skip=skip,
        limit=limit,
    )
    return {
        "items": [to_response(link) for link in links],
        "total": total,
        "skip": skip,
        "limit": limit,
    }


def ownership_error(error: Exception) -> HTTPException:
    if isinstance(error, LinkForbiddenError):
        return HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=str(error),
        )
    return HTTPException(
        status_code=status.HTTP_404_NOT_FOUND,
        detail="Short link not found.",
    )


@router.get(
    "/{code}/stats",
    response_model=LinkStatsResponse,
)
async def link_stats(
    code: str,
    db: Annotated[AsyncSession, Depends(get_db)],
    user: Annotated[User, Depends(get_current_user)],
):
    try:
        return await analytics_service.get_stats(db, code, user)
    except (LinkForbiddenError, LinkNotFoundError) as error:
        raise ownership_error(error) from error


@router.get("/{code}/qr")
async def link_qr(
    code: str,
    db: Annotated[AsyncSession, Depends(get_db)],
    user: Annotated[User, Depends(get_current_user)],
):
    try:
        link = await link_service.get_owned_link(db, code, user)
    except (LinkForbiddenError, LinkNotFoundError) as error:
        raise ownership_error(error) from error
    png = generate_png(analytics_service.short_url(link.code))
    return Response(content=png, media_type="image/png")


@router.patch(
    "/{code}",
    response_model=ShortLinkResponse,
)
async def update_link(
    code: str,
    data: ShortLinkUpdate,
    db: Annotated[AsyncSession, Depends(get_db)],
    user: Annotated[User, Depends(get_current_user)],
):
    try:
        link = await link_service.get_owned_link(db, code, user)
    except (LinkForbiddenError, LinkNotFoundError) as error:
        raise ownership_error(error) from error
    return to_response(await link_service.update_link(db, link, data))


@router.delete(
    "/{code}",
    status_code=status.HTTP_204_NO_CONTENT,
)
async def delete_link(
    code: str,
    db: Annotated[AsyncSession, Depends(get_db)],
    user: Annotated[User, Depends(get_current_user)],
):
    try:
        link = await link_service.get_owned_link(db, code, user)
    except (LinkForbiddenError, LinkNotFoundError) as error:
        raise ownership_error(error) from error
    await link_service.delete_link(db, link)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
