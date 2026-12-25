from datetime import UTC, datetime, timedelta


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


def create_link(test_client, headers, code, **extra):
    payload = {
        "destination_url": "https://example.com/page",
        "code": code,
    }
    payload.update(extra)
    response = test_client.post(
        "/api/v1/links",
        headers=headers,
        json=payload,
    )
    assert response.status_code == 201
    return response.json()


def test_list_links_is_paginated(client):
    test_client, _factory = client
    headers = auth_headers(test_client)
    for code in ("first1", "second2", "third3"):
        create_link(test_client, headers, code)

    response = test_client.get("/api/v1/links?skip=1&limit=2", headers=headers)
    assert response.status_code == 200
    body = response.json()
    assert body["total"] == 3
    assert body["skip"] == 1
    assert body["limit"] == 2
    assert len(body["items"]) == 2

    empty = test_client.get("/api/v1/links?skip=10", headers=headers)
    assert empty.json()["items"] == []


def test_update_and_delete_link(client):
    test_client, _factory = client
    headers = auth_headers(test_client)
    create_link(test_client, headers, "editable")

    updated = test_client.patch(
        "/api/v1/links/editable",
        headers=headers,
        json={"destination_url": "https://example.com/new"},
    )
    assert updated.status_code == 200
    assert updated.json()["destination_url"] == ("https://example.com/new")

    disabled = test_client.patch(
        "/api/v1/links/editable",
        headers=headers,
        json={"is_active": False},
    )
    assert disabled.status_code == 200
    assert disabled.json()["is_active"] is False

    redirect = test_client.get("/editable", follow_redirects=False)
    assert redirect.status_code == 410

    deleted = test_client.delete("/api/v1/links/editable", headers=headers)
    assert deleted.status_code == 204

    missing = test_client.get("/editable", follow_redirects=False)
    assert missing.status_code == 404
    assert (
        test_client.get("/api/v1/links", headers=headers).json()["total"] == 0
    )


def test_update_can_clear_expiry_and_quota(client):
    test_client, _factory = client
    headers = auth_headers(test_client)
    expiry = (datetime.now(UTC) + timedelta(days=5)).isoformat()
    create_link(
        test_client,
        headers,
        "limited3",
        expires_at=expiry,
        max_clicks=10,
    )

    response = test_client.patch(
        "/api/v1/links/limited3",
        headers=headers,
        json={"expires_at": None, "max_clicks": None},
    )
    assert response.status_code == 200
    assert response.json()["expires_at"] is None
    assert response.json()["max_clicks"] is None


def test_update_and_delete_enforce_ownership(client):
    test_client, _factory = client
    owner = auth_headers(test_client)
    create_link(test_client, owner, "protected")

    other = auth_headers(
        test_client,
        email="bob@example.com",
        username="bob",
    )
    assert (
        test_client.patch(
            "/api/v1/links/protected",
            headers=other,
            json={"is_active": False},
        ).status_code
        == 403
    )
    assert (
        test_client.delete(
            "/api/v1/links/protected", headers=other
        ).status_code
        == 403
    )


def test_cors_preflight_allows_configured_origin(client):
    test_client, _factory = client
    response = test_client.options(
        "/api/v1/links",
        headers={
            "Origin": "http://localhost:5173",
            "Access-Control-Request-Method": "POST",
            "Access-Control-Request-Headers": "authorization",
        },
    )
    assert response.status_code == 200
    assert (
        response.headers["access-control-allow-origin"]
        == "http://localhost:5173"
    )
