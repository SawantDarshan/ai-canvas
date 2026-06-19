import json
from fastapi import APIRouter, Depends, Query
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth import require_user
from app.db import get_db
from app.models import User
from app.usage import check_and_consume_quota

router = APIRouter(prefix="/api")


def _generate_connections(cards: list[dict]) -> list[dict]:
    """Generate sequential connections between cards based on their order.
    Each connection links card index i to i+1, creating a flow."""
    connections = []
    for i in range(len(cards) - 1):
        connections.append({"from": i, "to": i + 1})
    return connections

class ResearchRequest(BaseModel):
    topic: str

@router.post("/research")
async def research(
    request: ResearchRequest,
    user: User = Depends(require_user),
    db: AsyncSession = Depends(get_db),
):
    """Non-streaming research endpoint — returns all cards at once."""
    await check_and_consume_quota(user, db)

    from app.agents.orchestrator import orchestrator_agent
    from app.agents.researcher import research_agent
    from app.agents.image_agent import image_agent
    from app.agents.fact_checker import fact_checker_agent
    from app.agents.canvas_builder import canvas_builder_agent

    state = {"topic": request.topic, "sub_topics": [], "research_cards": [],
             "image_cards": [], "fact_cards": [], "feedback_requests": [], "round": 0, "canvas_output": {}}

    state.update(await orchestrator_agent(state))
    state.update(await research_agent(state))
    state.update(await image_agent(state))
    state.update(await fact_checker_agent(state))
    state.update(await canvas_builder_agent(state))

    # Return cards in frontend-friendly format
    all_cards = (
        state.get("research_cards", [])
        + state.get("image_cards", [])
        + state.get("fact_cards", [])
    )
    cards = [
        {
            "title": c.get("title", "Untitled"),
            "body": c.get("body", ""),
            "cardType": c.get("type", "concept"),
            "imageUrl": c.get("image_url"),
            "sourceUrl": c.get("source_url"),
            "imageSource": c.get("image_source"),
        }
        for c in all_cards
    ]
    return {"cards": cards}

@router.get("/research/stream")
async def research_stream(
    topic: str = Query(..., min_length=1, max_length=200),
    image_source: str = Query(default="wikipedia"),
    video_source: str = Query(default="youtube"),
    user: User = Depends(require_user),
    db: AsyncSession = Depends(get_db),
):
    """SSE streaming endpoint — streams cards as agents produce them."""

    # Enforce quota before opening the stream so over-limit users get a clean
    # 402 instead of a half-broken event stream.
    await check_and_consume_quota(user, db)

    async def event_generator():
        from app.agents.orchestrator import orchestrator_agent
        from app.agents.researcher import research_agent
        from app.agents.image_agent import image_agent
        from app.agents.video_agent import video_agent
        from app.agents.fact_checker import fact_checker_agent

        state = {"topic": topic, "sub_topics": [], "research_cards": [],
                 "image_cards": [], "video_cards": [], "fact_cards": [], "feedback_requests": [],
                 "round": 0, "canvas_output": {}, "image_source": image_source,
                 "video_source": video_source}

        # Orchestrator
        result = await orchestrator_agent(state)
        state.update(result)

        # Stream research cards
        result = await research_agent(state)
        for card in result.get("research_cards", []):
            yield f"data: {json.dumps(card)}\n\n"
        state.update(result)

        # Stream image cards
        result = await image_agent(state)
        for card in result.get("image_cards", []):
            yield f"data: {json.dumps(card)}\n\n"
        state.update(result)

        # Stream video cards
        result = await video_agent(state)
        for card in result.get("video_cards", []):
            yield f"data: {json.dumps(card)}\n\n"
        state.update(result)

        # Stream fact cards
        result = await fact_checker_agent(state)
        for card in result.get("fact_cards", []):
            yield f"data: {json.dumps(card)}\n\n"
        state.update(result)

        # Generate knowledge graph layout via AI
        from app.agents.graph_builder import graph_builder_agent
        graph_result = await graph_builder_agent(state)
        graph = graph_result.get("graph", {})
        if graph:
            yield f"data: {json.dumps({'_type': 'graph', 'nodes': graph.get('nodes', []), 'edges': graph.get('edges', [])})}\n\n"

        # Done signal
        yield "event: done\ndata: {}\n\n"

    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
        },
    )