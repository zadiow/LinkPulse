from html import escape
from typing import Annotated

from fastapi import (
    APIRouter,
    BackgroundTasks,
    Depends,
    HTTPException,
    Request,
    status,
)
from fastapi.responses import HTMLResponse, RedirectResponse
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker

from app.core.link_errors import LinkGoneError, LinkNotFoundError
from app.core.link_policy import LinkState
from app.main import get_db, get_session_factory
from app.services import analytics as analytics_service
from app.services import link as link_service

router = APIRouter(tags=["Redirection"])

MESSAGES = {
    LinkState.EXPIRED: "Ce lien a expiré.",
    LinkState.QUOTA_EXCEEDED: "Ce lien a atteint son quota de clics.",
    LinkState.INACTIVE: "Ce lien a été désactivé.",
}


def gone_page(reason: LinkState) -> str:
    message = escape(MESSAGES.get(reason, "Ce lien n'est plus disponible."))
    return f"""<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>410 Gone</title>
<style>
body {{ font-family: system-ui, sans-serif; background: #f8fafc;
color: #0f172a; display: grid; place-items: center; min-height: 100vh;
margin: 0; }}
main {{ background: white; padding: 2rem; border-radius: 12px;
box-shadow: 0 4px 20px #0001; text-align: center; }}
h1 {{ margin-top: 0; color: #b91c1c; }}
</style>
</head>
<body>
<main>
<h1>410 — Lien indisponible</h1>
<p>{message}</p>
</main>
</body>
</html>"""


@router.get("/{code}")
async def redirect(
    code: str,
    request: Request,
    background_tasks: BackgroundTasks,
    db: Annotated[AsyncSession, Depends(get_db)],
    session_factory: Annotated[
        async_sessionmaker[AsyncSession],
        Depends(get_session_factory),
    ],
):
    try:
        destination = await link_service.resolve_link(db, code)
    except LinkNotFoundError as error:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Short link not found.",
        ) from error
    except LinkGoneError as error:
        return HTMLResponse(
            content=gone_page(error.reason),
            status_code=status.HTTP_410_GONE,
        )
    background_tasks.add_task(
        analytics_service.record_click,
        code,
        request.headers.get("user-agent"),
        request.headers.get("referer"),
        request.client.host if request.client else None,
        session_factory,
    )
    return RedirectResponse(
        url=destination,
        status_code=status.HTTP_302_FOUND,
    )
