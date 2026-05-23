from fastapi import APIRouter
from pydantic import BaseModel
from urllib.parse import quote

router = APIRouter(prefix="/api")


class GenerateImageRequest(BaseModel):
    topic: str
    style: str = "illustration"  # illustration, diagram, photo


@router.post("/image/generate")
async def generate_image(request: GenerateImageRequest):
    """On-demand AI image generation using Pollinations.ai (free, no API key)."""
    prompt = f"{request.style} of {request.topic}, clean, professional, minimal"
    encoded_prompt = quote(prompt)
    image_url = f"https://image.pollinations.ai/prompt/{encoded_prompt}?width=600&height=400&nologo=true"

    return {
        "image_url": image_url,
        "image_source": "ai_generated",
        "prompt": prompt,
    }


@router.post("/image/wikipedia")
async def wikipedia_image(request: GenerateImageRequest):
    """Fetch Wikipedia image for a topic."""
    from app.agents.image_agent import fetch_wikipedia_image

    card = await fetch_wikipedia_image(request.topic)
    if card:
        return {"image_url": card["image_url"], "image_source": "wikipedia", "title": card["title"]}
    return {"image_url": None, "image_source": "wikipedia", "title": None}