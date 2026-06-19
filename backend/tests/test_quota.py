import pytest
from fastapi import HTTPException

from app.auth import create_session_token
from app.db import AsyncSessionLocal
from app.usage import check_and_consume_quota
from tests.conftest import create_user


@pytest.mark.asyncio
async def test_quota_increments_for_free_user():
    user = await create_user(query_count=0)
    async with AsyncSessionLocal() as db:
        # Re-load user in this session.
        merged = await db.merge(user)
        await check_and_consume_quota(merged, db)
        assert merged.query_count == 1


@pytest.mark.asyncio
async def test_quota_blocks_after_limit():
    user = await create_user(query_count=5)
    async with AsyncSessionLocal() as db:
        merged = await db.merge(user)
        with pytest.raises(HTTPException) as exc:
            await check_and_consume_quota(merged, db)
        assert exc.value.status_code == 402
        assert exc.value.detail["error"] == "free_limit_reached"


@pytest.mark.asyncio
async def test_quota_unlimited_for_subscriber():
    user = await create_user(query_count=99, is_subscribed=True)
    async with AsyncSessionLocal() as db:
        merged = await db.merge(user)
        await check_and_consume_quota(merged, db)
        # Subscribers are never charged a quota.
        assert merged.query_count == 99


@pytest.mark.asyncio
async def test_research_endpoint_returns_402_when_exhausted(client):
    user = await create_user(query_count=5)
    client.cookies.set("session", create_session_token(user))
    response = await client.post("/api/research", json={"topic": "anything"})
    assert response.status_code == 402
    assert response.json()["detail"]["error"] == "free_limit_reached"


@pytest.mark.asyncio
async def test_research_endpoint_increments_count(client, monkeypatch):
    user = await create_user(query_count=0)
    client.cookies.set("session", create_session_token(user))

    # Stub the agent pipeline so the test is deterministic and offline —
    # we're verifying quota accounting, not the agents.
    async def _noop(state):
        return {}

    import app.agents.orchestrator as orch
    import app.agents.researcher as res
    import app.agents.image_agent as img
    import app.agents.fact_checker as fc
    import app.agents.canvas_builder as cb

    monkeypatch.setattr(orch, "orchestrator_agent", _noop)
    monkeypatch.setattr(res, "research_agent", _noop)
    monkeypatch.setattr(img, "image_agent", _noop)
    monkeypatch.setattr(fc, "fact_checker_agent", _noop)
    monkeypatch.setattr(cb, "canvas_builder_agent", _noop)

    response = await client.post("/api/research", json={"topic": "photosynthesis"})
    assert response.status_code == 200
    me = await client.get("/api/auth/me")
    assert me.json()["query_count"] == 1
