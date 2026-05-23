import json
import uuid
from app.agents.state import ResearchState
from app.agents.llm import get_groq_client, MODEL
from app.agents.prompts import FACT_CHECKER_SYSTEM, FACT_CHECKER_USER

async def fact_checker_agent(state: ResearchState) -> dict:
    """Verify claims with honest confidence assessment — no fabricated citations."""
    sub_topics = state.get("sub_topics", [])
    client = get_groq_client()

    cards = []
    for topic in sub_topics[:2]:
        response = await client.chat.completions.create(
            model=MODEL,
            messages=[
                {"role": "system", "content": FACT_CHECKER_SYSTEM},
                {"role": "user", "content": FACT_CHECKER_USER.format(subtopic=topic)},
            ],
            temperature=0.3,
            max_tokens=500,
        )

        content = response.choices[0].message.content.strip()
        try:
            data = json.loads(content)
        except json.JSONDecodeError:
            data = {
                "title": f"Verified: {topic}",
                "body": content,
                "confidence": "medium",
                "confidence_reasoning": "Unable to parse structured response",
                "verification_notes": None,
                "caveats": None,
            }

        cards.append({
            "id": str(uuid.uuid4()),
            "type": "fact",
            "title": data.get("title", f"Verified: {topic}"),
            "body": data.get("body", ""),
            "source_url": None,
            "image_url": None,
            "citation": None,  # Never fabricate citations
            "confidence": data.get("confidence", "medium"),
            "confidence_reasoning": data.get("confidence_reasoning"),
            "verification_notes": data.get("verification_notes"),
            "caveats": data.get("caveats"),
            "related_concepts": data.get("related_concepts", []),
        })

    return {"fact_cards": cards}