"""Test image agent - Wikipedia, Mermaid, Pollinations."""
import pytest

from app.agents.image_agent import (
    fetch_wikipedia_image,
    generate_mermaid_diagram,
    generate_svg_placeholder,
    generate_pollinations_image,
    image_agent,
)

@pytest.mark.asyncio
async def test_wikipedia_image_found():
    """Should find a Wikipedia image for a well-known topic."""
    result = await fetch_wikipedia_image("Elephant")
    assert result is not None, "Wikipedia returned no image for 'Elephant'"
    assert result["image_url"].startswith("http")
    assert result["image_source"] == "wikipedia"

@pytest.mark.asyncio
async def test_wikipedia_image_not_found():
    """Should return None for an obscure/nonexistent topic."""
    result = await fetch_wikipedia_image("xyznonexistenttopic12345abc")
    assert result is None

@pytest.mark.asyncio
async def test_mermaid_diagram():
    """Should generate a mermaid.ink image URL."""
    result = await generate_mermaid_diagram("photosynthesis")
    assert result is not None, "Mermaid diagram generation failed (LLM may be down)"
    assert "mermaid.ink/img/" in result["image_url"]
    assert result["image_source"] == "mermaid"

def test_svg_placeholder():
    """Should always generate an SVG placeholder."""
    result = generate_svg_placeholder("test topic")
    assert result["type"] == "image"
    assert result["image_source"] == "svg_placeholder"
    assert "<svg" in result["body"]

def test_pollinations_image():
    """Should generate a Pollinations URL (no network call)."""
    result = generate_pollinations_image("quantum computing")
    assert "pollinations.ai" in result["image_url"]
    assert result["image_source"] == "ai_generated"

@pytest.mark.asyncio
async def test_image_agent_none_returns_empty():
    """Image agent should return empty when image_source=none."""
    state = {
        "topic": "test", "sub_topics": ["test"],
        "research_cards": [], "image_cards": [], "video_cards": [],
        "fact_cards": [], "feedback_requests": [], "round": 0,
        "canvas_output": {}, "image_source": "none", "video_source": "none",
    }
    result = await image_agent(state)
    assert result["image_cards"] == []