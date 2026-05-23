import json
from app.agents.state import ResearchState
from app.agents.llm import get_groq_client, MODEL


async def graph_builder_agent(state: ResearchState) -> dict:
    """Take all research cards and produce a knowledge graph with positions and labeled edges."""
    topic = state["topic"]
    all_cards = (
        state.get("research_cards", [])
        + state.get("image_cards", [])
        + state.get("video_cards", [])
        + state.get("fact_cards", [])
    )

    # Build a summary of cards for the AI
    card_summaries = []
    for i, card in enumerate(all_cards):
        card_summaries.append(f"{i}: [{card.get('type','concept')}] {card.get('title','Untitled')}")

    cards_text = "\n".join(card_summaries)

    client = get_groq_client()
    response = await client.chat.completions.create(
        model=MODEL,
        messages=[
            {
                "role": "system",
                "content": (
                    "You are a knowledge graph layout designer. Given a research topic and a list of cards, "
                    "produce a spatial layout as a node-edge graph.\n\n"
                    "Rules:\n"
                    "- Position nodes using x,y values from 0.0 to 1.0 (normalized canvas coordinates)\n"
                    "- SPREAD NODES WIDELY — use the full range from 0.05 to 0.95\n"
                    "- Minimum distance between any two nodes should be at least 0.2\n"
                    "- Place the main topic concept near center (0.5, 0.5)\n"
                    "- Scatter related nodes around it in different directions — avoid clustering\n"
                    "- Assign size: 'large' for main concepts/images/videos, 'medium' for supporting, 'small' for facts/details\n"
                    "- Create edges with short relationship labels (2-4 words max)\n"
                    "- Not every node needs to connect to center — create a meaningful graph\n\n"
                    "Return ONLY valid JSON in this format:\n"
                    "{\n"
                    '  "nodes": [{"id": 0, "x": 0.5, "y": 0.5, "size": "large"}, ...],\n'
                    '  "edges": [{"from": 0, "to": 1, "label": "relationship"}, ...]\n'
                    "}"
                ),
            },
            {
                "role": "user",
                "content": f"Topic: {topic}\n\nCards:\n{cards_text}\n\nCreate the knowledge graph layout.",
            },
        ],
        temperature=0.4,
        max_tokens=2000,
    )

    content = response.choices[0].message.content.strip()

    # Parse JSON
    try:
        # Try to extract JSON from response
        start = content.find("{")
        end = content.rfind("}") + 1
        if start >= 0 and end > start:
            graph = json.loads(content[start:end])
        else:
            graph = json.loads(content)
    except json.JSONDecodeError:
        # Fallback: simple radial layout
        graph = _fallback_layout(all_cards)

    # Validate and sanitize
    nodes = graph.get("nodes", [])
    edges = graph.get("edges", [])

    # Ensure all card indices have a node entry
    for i in range(len(all_cards)):
        if not any(n.get("id") == i for n in nodes):
            angle = (i / len(all_cards)) * 6.28
            nodes.append({
                "id": i,
                "x": 0.5 + 0.35 * __import__("math").cos(angle),
                "y": 0.5 + 0.35 * __import__("math").sin(angle),
                "size": "medium",
            })

    return {
        "graph": {
            "nodes": nodes,
            "edges": edges,
        }
    }


def _fallback_layout(cards: list) -> dict:
    """Simple radial fallback if AI fails."""
    import math
    nodes = []
    edges = []
    n = len(cards)
    for i in range(n):
        angle = (i / n) * 2 * math.pi
        radius = 0.35
        nodes.append({
            "id": i,
            "x": 0.5 + radius * math.cos(angle),
            "y": 0.5 + radius * math.sin(angle),
            "size": "large" if cards[i].get("type") in ("image", "video") else "medium",
        })
        # Connect to next
        if i > 0:
            edges.append({"from": 0, "to": i, "label": "related"})
    return {"nodes": nodes, "edges": edges}