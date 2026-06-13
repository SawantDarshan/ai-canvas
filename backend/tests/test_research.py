import json

import pytest


@pytest.mark.asyncio
async def test_research_endpoint_returns_cards(auth_client):
    response = await auth_client.post("/api/research", json={"topic": "photosynthesis"})
    assert response.status_code == 200
    data = response.json()
    assert "cards" in data
    assert len(data["cards"]) > 0
    # Verify card shape
    card = data["cards"][0]
    assert "title" in card
    assert "body" in card
    assert "cardType" in card


@pytest.mark.asyncio
async def test_research_endpoint_card_types(auth_client):
    response = await auth_client.post("/api/research", json={"topic": "quantum physics"})
    data = response.json()
    card_types = {c["cardType"] for c in data["cards"]}
    # Mock agents produce concept, image, and fact cards
    assert len(card_types) >= 1


@pytest.mark.asyncio
async def test_research_endpoint_missing_topic(auth_client):
    response = await auth_client.post("/api/research", json={})
    assert response.status_code == 422  # Pydantic validation error


@pytest.mark.asyncio
async def test_research_requires_auth(client):
    """Anonymous research requests are rejected."""
    response = await client.post("/api/research", json={"topic": "anything"})
    assert response.status_code == 401


@pytest.mark.asyncio
async def test_sse_stream_returns_events(auth_client):
    async with auth_client.stream("GET", "/api/research/stream?topic=quantum") as response:
        assert response.status_code == 200
        assert "text/event-stream" in response.headers["content-type"]
        events = []
        async for line in response.aiter_lines():
            if line.startswith("data:"):
                events.append(line)
        assert len(events) >= 3  # research + image + fact cards
        # Verify each event is valid JSON
        for event in events:
            payload = event.removeprefix("data: ").strip()
            if payload and payload != "{}":
                parsed = json.loads(payload)
                assert "title" in parsed


@pytest.mark.asyncio
async def test_sse_stream_missing_topic(auth_client):
    response = await auth_client.get("/api/research/stream")
    assert response.status_code == 422


@pytest.mark.asyncio
async def test_sse_stream_requires_auth(client):
    """Anonymous streaming requests are rejected before the stream opens."""
    response = await client.get("/api/research/stream?topic=quantum")
    assert response.status_code == 401
