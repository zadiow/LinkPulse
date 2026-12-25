def test_me_returns_current_user(client):
    test_client, _factory = client
    register = test_client.post(
        "/api/v1/auth/register",
        json={
            "username": "alice",
            "email": "alice@example.com",
            "password": "pass12345",
        },
    )
    assert register.status_code == 201

    login = test_client.post(
        "/api/v1/auth/login",
        json={
            "email": "alice@example.com",
            "password": "pass12345",
        },
    )
    assert login.status_code == 200
    token = login.json()["access_token"]

    response = test_client.get(
        "/api/v1/auth/me",
        headers={"Authorization": f"Bearer {token}"},
    )
    assert response.status_code == 200
    body = response.json()
    assert body["email"] == "alice@example.com"
    assert body["username"] == "alice"
    assert "hashed_password" not in body


def test_me_requires_auth(client):
    test_client, _factory = client
    response = test_client.get("/api/v1/auth/me")
    assert response.status_code == 401


def test_duplicate_registration_conflicts(client):
    test_client, _factory = client
    payload = {
        "username": "alice",
        "email": "alice@example.com",
        "password": "pass12345",
    }
    assert (
        test_client.post("/api/v1/auth/register", json=payload).status_code
        == 201
    )
    assert (
        test_client.post("/api/v1/auth/register", json=payload).status_code
        == 409
    )
