import uuid
import base64
import httpx
from urllib.parse import quote
from app.agents.state import ResearchState
from app.agents.llm import get_groq_client, MODEL


async def fetch_wikipedia_image(topic: str) -> dict | None:
    """Try to get an image from Wikipedia for the given topic."""
    url = f"https://en.wikipedia.org/api/rest_v1/page/summary/{quote(topic)}"
    try:
        async with httpx.AsyncClient(timeout=10) as client:
            resp = await client.get(url)
            if resp.status_code == 200:
                data = resp.json()
                thumbnail = data.get("thumbnail", {})
                image_url = thumbnail.get("source")
                if image_url:
                    return {
                        "id": str(uuid.uuid4()),
                        "type": "image",
                        "title": data.get("title", topic),
                        "body": data.get("extract", f"Image related to {topic}"),
                        "source_url": data.get("content_urls", {}).get("desktop", {}).get("page"),
                        "image_url": image_url,
                        "image_source": "wikipedia",
                        "citation": f"Wikipedia: {data.get('title', topic)}",
                        "confidence": "high",
                    }
    except Exception:
        pass
    return None


def mermaid_to_image_url(mermaid_code: str) -> str:
    """Convert Mermaid code to an image URL using mermaid.ink."""
    encoded = base64.urlsafe_b64encode(mermaid_code.encode("utf-8")).decode("utf-8")
    return f"https://mermaid.ink/img/{encoded}"

async def generate_mermaid_diagram(topic: str) -> dict | None:
    """Use LLM to generate a Mermaid.js diagram for the topic."""
    try:
        client = get_groq_client()
        response = await client.chat.completions.create(
            model=MODEL,
            messages=[
                {
                    "role": "system",
                    "content": (
                        "You are a diagram expert. Given a topic, generate a simple Mermaid.js flowchart "
                        "that illustrates the key concepts and relationships. "
                        "Return ONLY the mermaid code, no markdown fences, no explanation. "
                        "Keep it concise (max 8 nodes). Use 'graph TD' syntax only."
                    ),
                },
                {"role": "user", "content": f"Create a diagram for: {topic}"},
            ],
            temperature=0.5,
            max_tokens=400,
        )
        diagram_code = response.choices[0].message.content.strip()
        # Remove markdown fences if present
        if diagram_code.startswith("```"):
            lines = diagram_code.split("\n")
            diagram_code = "\n".join(lines[1:-1] if lines[-1].strip() == "```" else lines[1:])
        if diagram_code:
            image_url = mermaid_to_image_url(diagram_code)
            return {
                "id": str(uuid.uuid4()),
                "type": "image",
                "title": f"Diagram: {topic}",
                "body": f"Concept diagram for {topic}",
                "source_url": None,
                "image_url": image_url,
                "image_source": "mermaid",
                "citation": None,
                "confidence": None,
            }
    except Exception:
        pass
    return None


def generate_svg_placeholder(topic: str) -> dict:
    """Generate a simple SVG placeholder as last resort."""
    # Use hash for consistent color
    color_hash = hash(topic) % 360
    svg = (
        f'<svg xmlns="http://www.w3.org/2000/svg" width="400" height="200" viewBox="0 0 400 200">'
        f'<rect width="400" height="200" rx="12" fill="hsl({color_hash}, 60%, 90%)"/>'
        f'<text x="200" y="90" text-anchor="middle" font-family="system-ui" font-size="16" '
        f'font-weight="bold" fill="hsl({color_hash}, 60%, 30%)">{topic[:40]}</text>'
        f'<text x="200" y="120" text-anchor="middle" font-family="system-ui" font-size="12" '
        f'fill="hsl({color_hash}, 40%, 50%)">Visual placeholder</text>'
        f'</svg>'
    )
    return {
        "id": str(uuid.uuid4()),
        "type": "image",
        "title": f"Visual: {topic}",
        "body": svg,
        "source_url": None,
        "image_url": None,
        "image_source": "svg_placeholder",
        "citation": None,
        "confidence": None,
    }


def generate_pollinations_image(topic: str) -> dict:
    """Generate an AI image URL using Pollinations.ai (free, no key)."""
    from urllib.parse import quote as url_quote
    prompt = f"illustration of {topic}, clean, professional, minimal, educational"
    encoded_prompt = url_quote(prompt)
    image_url = f"https://image.pollinations.ai/prompt/{encoded_prompt}?width=600&height=400&nologo=true"
    return {
        "id": str(uuid.uuid4()),
        "type": "image",
        "title": f"AI: {topic}",
        "body": f"AI-generated illustration for {topic}",
        "source_url": None,
        "image_url": image_url,
        "image_source": "ai_generated",
        "citation": None,
        "confidence": None,
    }

async def image_agent(state: ResearchState) -> dict:
    """Find relevant images for each subtopic based on user's image_source preference."""
    sub_topics = state.get("sub_topics", [])
    image_source = state.get("image_source", "wikipedia")

    # If user chose "none", skip image generation entirely
    if image_source == "none":
        return {"image_cards": []}

    cards = []
    for topic in sub_topics[:3]:
        card = None

        if image_source == "wikipedia":
            card = await fetch_wikipedia_image(topic)
            # Fallback to mermaid if wikipedia has no image
            if not card:
                card = await generate_mermaid_diagram(topic)
        elif image_source == "mermaid":
            card = await generate_mermaid_diagram(topic)
        elif image_source == "ai_generated":
            card = generate_pollinations_image(topic)

        # Final fallback: SVG placeholder
        if not card:
            card = generate_svg_placeholder(topic)

        cards.append(card)

    return {"image_cards": cards}
