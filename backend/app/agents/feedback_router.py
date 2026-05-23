from app.agents.state import ResearchState

async def feedback_router(state: ResearchState) -> dict:
    """Route feedback requests between agents. If none, pass through."""
    feedback_requests = state.get("feedback_requests", [])

    if not feedback_requests or state.get("round", 1) >= 2:
        # No feedback needed or max rounds reached — clear and proceed
        return {"feedback_requests": [], "round": 2}

    # Increment round so agents know they're in feedback mode
    return {"round": 2}