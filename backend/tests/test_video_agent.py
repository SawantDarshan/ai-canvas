"""Test video agent - YouTube scraping."""
import asyncio
import pytest

from app.agents.video_agent import search_youtube_videos, video_agent

@pytest.mark.asyncio
async def test_search_youtube_returns_video_id():
    """Should return at least one video with a valid 11-char video ID."""
    results = await search_youtube_videos("python programming tutorial", max_results=2)
    assert len(results) > 0, "No videos found — YouTube scraping may be blocked"
    for card in results:
        assert card["type"] == "video"
        assert len(card["video_id"]) == 11
        assert card["source_url"].startswith("https://www.youtube.com/watch?v=")
        assert card["title"]

@pytest.mark.asyncio
async def test_video_agent_with_youtube():
    """Video agent should return video cards when video_source=youtube."""
    state = {
        "topic": "machine learning",
        "sub_topics": ["neural networks", "deep learning"],
        "research_cards": [], "image_cards": [], "video_cards": [],
        "fact_cards": [], "feedback_requests": [], "round": 0,
        "canvas_output": {}, "image_source": "none", "video_source": "youtube",
    }
    result = await video_agent(state)
    assert "video_cards" in result
    assert len(result["video_cards"]) > 0, "Video agent returned no cards"
    for card in result["video_cards"]:
        assert card["video_id"]
        assert card["type"] == "video"

@pytest.mark.asyncio
async def test_video_agent_none_returns_empty():
    """Video agent should return empty list when video_source=none."""
    state = {
        "topic": "test",
        "sub_topics": ["test topic"],
        "research_cards": [], "image_cards": [], "video_cards": [],
        "fact_cards": [], "feedback_requests": [], "round": 0,
        "canvas_output": {}, "image_source": "none", "video_source": "none",
    }
    result = await video_agent(state)
    assert result["video_cards"] == []