import json
from app.agents.state import ResearchState
from app.agents.llm import get_groq_client, MODEL
from app.agents.prompts import CANVAS_CONNECTION_SYSTEM, CANVAS_CONNECTION_USER

async def canvas_builder_agent(state: ResearchState) -> dict:
    """Arrange cards spatially and generate meaningful connections via LLM."""
    all_cards = (
        state.get("research_cards", [])
        + state.get("image_cards", [])
        + state.get("fact_cards", [])
    )

    # Simple grid layout
    nodes = []
    x, y = 100, 100
    col_width = 320
    row_height = 220
    cols = 3

    for i, card in enumerate(all_cards):
        col = i % cols
        row = i // cols
        nodes.append({
            "id": card["id"],
            "type": card["type"],
            "position": {"x": x + col * col_width, "y": y + row * row_height},
            "data": card,
        })

    # Generate connections using LLM
    connections = []
    if len(all_cards) >= 2:
        connections = await _generate_connections(all_cards)

    return {
        "canvas_output": {
            "nodes": nodes,
            "connections": connections,
            "groups": [],
        }
    }


async def _generate_connections(cards: list) -> list:
    """Use LLM to find meaningful relationships between cards."""
    client = get_groq_client()

    # Build summary for the LLM
    cards_summary = "\n".join(
        f"- \"{card.get('title', 'Untitled')}\" (type: {card.get('type', 'unknown')})"
        for card in cards
    )

    try:
        response = await client.chat.completions.create(
            model=MODEL,
            messages=[
                {"role": "system", "content": CANVAS_CONNECTION_SYSTEM},
                {"role": "user", "content": CANVAS_CONNECTION_USER.format(cards_summary=cards_summary)},
            ],
            temperature=0.4,
            max_tokens=500,
        )

        content = response.choices[0].message.content.strip()
        raw_connections = json.loads(content)
        if not isinstance(raw_connections, list):
            return []

        # Map title-based connections to id-based connections
        title_to_id = {card.get("title", ""): card["id"] for card in cards}
        connections = []
        for conn in raw_connections:
            from_id = title_to_id.get(conn.get("from_title"))
            to_id = title_to_id.get(conn.get("to_title"))
            if from_id and to_id:
                connections.append({
                    "from": from_id,
                    "to": to_id,
                    "relationship": conn.get("relationship", "relates_to"),
                    "label": conn.get("label", ""),
                })
        return connections

    except (json.JSONDecodeError, Exception):
        # Fallback: use related_concepts from cards to build connections
        title_to_id = {card.get("title", ""): card["id"] for card in cards}
        connections = []
        for card in cards:
            for related in card.get("related_concepts", []) or []:
                target_id = title_to_id.get(related)
                if target_id and target_id != card["id"]:
                    connections.append({
                        "from": card["id"],
                        "to": target_id,
                        "relationship": "relates_to",
                        "label": "related",
                    })
        return connections