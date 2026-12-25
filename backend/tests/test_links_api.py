import asyncio
from datetime import UTC, datetime, timedelta

from sqlalchemy import select

from app.core import base62
from app.models.user import User
from app.repositories import link as link_repository


def auth_headers(test_client):
    test_client.post(
        "/api/v1/auth/register",
        json={
            "username": "alice",
            "email": "alice@example.com",
            "password": "pass12345",
        },
    )
    response = test_client.post(
        "/api/v1/auth/login",
        json={
            "email": "alice@example.com",
            "password": "pass12345",
        },
    )
    assert response.status_code == 200
    return {"Authorization": f"Bearer {response.json()['access_token']}"}


def test_create_link_redirect_and_count(client):
    test_client, factory = client
    headers = auth_headers(test_client)

    response = test_client.post(
        "/api/v1/links",
        headers=headers,
        json={
            "destination_url": "https://example.com/page",
            "code": "campagne1",
        },
    )
    assert response.status_code == 201
    body = response.json()
    assert body["code"] == "campagne1"
    assert body["click_count"] == 0
    assert body["short_url"].endswith("/campagne1")

    conflict = test_client.post(
        "/api/v1/links",
        headers=headers,
        json={
            "destination_url": "https://example.com/other",
            "code": "campagne1",
        },
    )
    assert conflict.status_code == 409

    unauthenticated = test_client.post(
        "/api/v1/links",
        json={"destination_url": "https://example.com/page"},
    )
    assert unauthenticated.status_code == 401

    redirect = test_client.get("/campagne1", follow_redirects=False)
    assert redirect.status_code == 302
    assert redirect.headers["location"] == "https://example.com/page"

    async def read_click_count():
        async with factory() as db:
            link = await link_repository.get_by_code(db, "campagne1")
            return link.click_count

    assert asyncio.run(read_click_count()) == 1


def test_expired_quota_and_missing_links(client):
    test_client, factory = client
    headers = auth_headers(test_client)

    async def seed_expired():
        async with factory() as db:
            user = await db.scalar(
                select(User).where(User.email == "alice@example.com")
            )
            await link_repository.create(
                db,
                user_id=user.id,
                code="expired",
                destination_url="https://example.com/old",
                expires_at=datetime.now(UTC) - timedelta(days=1),
                max_clicks=None,
            )
            await db.commit()

    asyncio.run(seed_expired())

    expired = test_client.get("/expired", follow_redirects=False)
    assert expired.status_code == 410
    assert "410" in expired.text

    created = test_client.post(
        "/api/v1/links",
        headers=headers,
        json={
            "destination_url": "https://example.com/limited",
            "code": "limited",
            "max_clicks": 1,
        },
    )
    assert created.status_code == 201

    first = test_client.get("/limited", follow_redirects=False)
    assert first.status_code == 302
    second = test_client.get("/limited", follow_redirects=False)
    assert second.status_code == 410
    assert "quota" in second.text.lower() or "clics" in second.text

    missing = test_client.get("/doesnotexist", follow_redirects=False)
    assert missing.status_code == 404


def test_generated_code_is_base62(client):
    test_client, _factory = client
    headers = auth_headers(test_client)

    response = test_client.post(
        "/api/v1/links",
        headers=headers,
        json={"destination_url": "https://example.com/random"},
    )
    assert response.status_code == 201
    code = response.json()["code"]
    assert len(code) == 7
    assert set(code).issubset(set(base62.ALPHABET))
