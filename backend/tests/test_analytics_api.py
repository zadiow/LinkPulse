import asyncio

from sqlalchemy import select

from app.models.click import Click
from app.services import analytics

CHROME = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
    "AppleWebKit/537.36 (KHTML, like Gecko) "
    "Chrome/120.0.0.0 Safari/537.36"
)
FIREFOX = (
    "Mozilla/5.0 (X11; Linux x86_64; rv:121.0) " "Gecko/20100101 Firefox/121.0"
)


def auth_headers(test_client, *, email="alice@example.com", username="alice"):
    test_client.post(
        "/api/v1/auth/register",
        json={
            "username": username,
            "email": email,
            "password": "pass12345",
        },
    )
    response = test_client.post(
        "/api/v1/auth/login",
        json={"email": email, "password": "pass12345"},
    )
    assert response.status_code == 200
    return {"Authorization": f"Bearer {response.json()['access_token']}"}


def create_link(test_client, headers, code):
    response = test_client.post(
        "/api/v1/links",
        headers=headers,
        json={
            "destination_url": "https://example.com/campaign",
            "code": code,
        },
    )
    assert response.status_code == 201


def test_clicks_are_logged_and_aggregated(client):
    test_client, factory = client
    headers = auth_headers(test_client)
    create_link(test_client, headers, "tracked")

    first = test_client.get(
        "/tracked",
        follow_redirects=False,
        headers={"User-Agent": CHROME, "Referer": "https://google.com"},
    )
    second = test_client.get(
        "/tracked",
        follow_redirects=False,
        headers={"User-Agent": FIREFOX},
    )
    assert first.status_code == 302
    assert second.status_code == 302

    async def read_clicks():
        async with factory() as db:
            clicks = (await db.scalars(select(Click))).all()
            return [
                (click.browser, click.device_type, click.referrer)
                for click in clicks
            ]

    rows = asyncio.run(read_clicks())
    assert len(rows) == 2
    assert {browser for browser, _, _ in rows} == {"Chrome", "Firefox"}
    assert {device for _, device, _ in rows} == {"desktop"}
    assert any(referrer == "https://google.com" for _, _, referrer in rows)

    stats = test_client.get("/api/v1/links/tracked/stats", headers=headers)
    assert stats.status_code == 200
    body = stats.json()
    assert body["total_clicks"] == 2
    assert body["recorded_clicks"] == 2
    assert len(body["daily"]) == 1
    assert body["daily"][0]["clicks"] == 2
    assert {item["name"] for item in body["browsers"]} == {
        "Chrome",
        "Firefox",
    }


def test_qr_endpoint_returns_png(client):
    test_client, _factory = client
    headers = auth_headers(test_client)
    create_link(test_client, headers, "qrcode")

    response = test_client.get("/api/v1/links/qrcode/qr", headers=headers)
    assert response.status_code == 200
    assert response.headers["content-type"] == "image/png"
    assert response.content.startswith(b"\x89PNG\r\n\x1a\n")


def test_stats_and_qr_enforce_ownership(client):
    test_client, _factory = client
    owner_headers = auth_headers(test_client)
    create_link(test_client, owner_headers, "private1")

    other_headers = auth_headers(
        test_client,
        email="bob@example.com",
        username="bob",
    )
    stats = test_client.get(
        "/api/v1/links/private1/stats", headers=other_headers
    )
    assert stats.status_code == 403

    qr = test_client.get("/api/v1/links/private1/qr", headers=other_headers)
    assert qr.status_code == 403

    missing = test_client.get(
        "/api/v1/links/unknown/stats", headers=owner_headers
    )
    assert missing.status_code == 404


def test_short_url_matches_created_code(client):
    test_client, _factory = client
    headers = auth_headers(test_client)
    response = test_client.post(
        "/api/v1/links",
        headers=headers,
        json={
            "destination_url": "https://example.com/url",
            "code": "monlien",
        },
    )
    assert response.status_code == 201
    assert analytics.short_url("monlien") == response.json()["short_url"]
