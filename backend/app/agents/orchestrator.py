import json
from app.agents.state import ResearchState
from app.agents.llm import get_groq_client, MODEL
from app.agents.prompts import ORCHESTRATOR_SYSTEM, ORCHESTRATOR_USER


async def orchestrator_agent(state: ResearchState) -> dict:
    """Decompose topic into typed research units with connection hints."""
    topic = state["topic"]
    client = get_groq_client()

    response = await client.chat.completions.create(
        model=MODEL,
        messages=[
            {"role": "system", "content": ORCHESTRATOR_SYSTEM},
            {"role": "user", "content": ORCHESTRATOR_USER.format(topic=topic)},
        ],
        temperature=0.7,
        max_tokens=1000,
    )

    content = response.choices[0].message.content.strip()
    try:
        units = json.loads(content)
        if not isinstance(units, list):
            units = [{"subtopic": content, "card_type": "concept"}]
    except json.JSONDecodeError:
        # Fallback: split by newlines
        lines = [line.strip("- ").strip() for line in content.split("\n") if line.strip()]
        units = [{"subtopic": line, "card_type": "concept"} for line in lines]

    # Extract subtopics list for backward compatibility
    sub_topics = [u.get("subtopic", u) if isinstance(u, dict) else u for u in units[:6]]

    return {
        "sub_topics": sub_topics,
        "research_units": units[:6],
        "round": 1,
    }