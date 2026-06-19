import pytest

from app.auth import create_session_token
from tests.conftest import create_user


@pytest.mark.asyncio
async def test_me_unauthenticated(client):
    response = await client.get("/api/auth/me")
    assert response.status_code == 401


@pytest.mark.asyncio
async def test_me_authenticated(auth_client):
    response = await auth_client.get("/api/auth/me")
    assert response.status_code == 200
    data = response.json()
    assert data["user"]["email"] == "u@example.com"
    assert data["query_count"] == 0
    assert data["free_limit"] == 5
    assert data["is_subscribed"] is False


@pytest.mark.asyncio
async def test_me_reflects_usage(client):
    user = await create_user(query_count=3)
    token = create_session_token(user)
    client.cookies.set("session", token)
    response = await client.get("/api/auth/me")
    data = response.json()
    assert data["query_count"] == 3


@pytest.mark.asyncio
async def test_logout_clears_cookie(auth_client):
    response = await auth_client.post("/api/auth/logout")
    assert response.status_code == 200
    assert response.json()["ok"] is True
