import uuid
import re
import httpx
from app.agents.state import ResearchState


async def search_youtube_videos(topic: str, max_results: int = 1) -> list[dict]:
    """Search YouTube for videos by scraping search results page."""
    try:
        url = f"https://www.youtube.com/results?search_query={topic.replace(' ', '+')}"
        async with httpx.AsyncClient(timeout=15) as client:
            resp = await client.get(url, headers={
                "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
                "Accept-Language": "en-US,en;q=0.9",
            })
            if resp.status_code != 200:
                return []

            # Extract video IDs from the page
            video_ids = re.findall(r'"videoId":"([a-zA-Z0-9_-]{11})"', resp.text)
            # Get unique video IDs
            seen = set()
            unique_ids = []
            for vid in video_ids:
                if vid not in seen:
                    seen.add(vid)
                    unique_ids.append(vid)
                if len(unique_ids) >= max_results:
                    break

            # Extract titles (best effort)
            titles = re.findall(r'"title":\{"runs":\[\{"text":"([^"]+)"\}', resp.text)

            cards = []
            for i, video_id in enumerate(unique_ids):
                title = titles[i] if i < len(titles) else f"Video: {topic}"
                cards.append({
                    "id": str(uuid.uuid4()),
                    "type": "video",
                    "title": title,
                    "body": f"YouTube video about {topic}",
                    "source_url": f"https://www.youtube.com/watch?v={video_id}",
                    "image_url": None,
                    "image_source": None,
                    "video_id": video_id,
                    "citation": "YouTube",
                    "confidence": None,
                })
            return cards
    except Exception:
        return []


async def video_agent(state: ResearchState) -> dict:
    """Find relevant YouTube videos for subtopics."""
    sub_topics = state.get("sub_topics", [])
    video_source = state.get("video_source", "youtube")

    if video_source == "none":
        return {"video_cards": []}

    cards = []
    for topic in sub_topics[:2]:
        results = await search_youtube_videos(topic, max_results=1)
        cards.extend(results)

    return {"video_cards": cards}