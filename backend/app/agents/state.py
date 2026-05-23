from typing import TypedDict


class Card(TypedDict):
    id: str
    type: str  # concept, fact, image, study, diagram
    title: str
    body: str
    source_url: str | None
    image_url: str | None
    image_source: str | None  # wikipedia, mermaid, svg_placeholder, ai_generated
    citation: str | None
    confidence: str | None  # high, medium, low


class FeedbackRequest(TypedDict):
    from_agent: str
    to_agent: str
    request: str
    context: dict


class ResearchUnit(TypedDict):
    subtopic: str
    card_type: str  # concept, fact, study, diagram, debate
    why_important: str
    connects_to: list[str]


class ResearchState(TypedDict):
    topic: str
    sub_topics: list[str]
    research_units: list[ResearchUnit]
    research_cards: list[Card]
    image_cards: list[Card]
    video_cards: list[Card]
    fact_cards: list[Card]
    feedback_requests: list[FeedbackRequest]
    round: int
    canvas_output: dict
    image_source: str
    video_source: str
