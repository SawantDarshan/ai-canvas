import json
import uuid
from app.agents.state import ResearchState
from app.agents.llm import get_groq_client, MODEL
from app.agents.prompts import RESEARCHER_SYSTEM, RESEARCHER_USER


async def research_agent(state: ResearchState) -> dict:
    """Produce deep research cards with connections and progressive disclosure."""
    sub_topics = state.get("sub_topics", [])
    research_units = state.get("research_units", [])
    client = get_groq_client()

    cards = []
    for i, topic in enumerate(sub_topics[:4]):
        # Determine card type from research_units if available
        card_type = "concept"
        if i < len(research_units) and isinstance(research_units[i], dict):
            card_type = research_units[i].get("card_type", "concept")

        response = await client.chat.completions.create(
            model=MODEL,
            messages=[
                {"role": "system", "content": RESEARCHER_SYSTEM},
                {"role": "user", "content": RESEARCHER_USER.format(card_type=card_type, subtopic=topic)},
            ],
            temperature=0.5,
            max_tokens=800,
        )

        content = response.choices[0].message.content.strip()
        try:
            data = json.loads(content)
        except json.JSONDecodeError:
            data = {"title": topic, "body": content}

        cards.append({
            "id": str(uuid.uuid4()),
            "type": data.get("card_type", card_type),
            "title": data.get("title", topic),
            "body": data.get("body", ""),
            "key_insight": data.get("key_insight"),
            "related_concepts": data.get("related_concepts", []),
            "go_deeper": data.get("go_deeper"),
            "source_url": None,
            "image_url": None,
            "citation": None,
            "confidence": None,
        })

    return {"research_cards": cards}