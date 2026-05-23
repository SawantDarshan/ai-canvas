from langgraph.graph import StateGraph, END

from app.agents.state import ResearchState
from app.agents.orchestrator import orchestrator_agent
from app.agents.researcher import research_agent
from app.agents.image_agent import image_agent
from app.agents.fact_checker import fact_checker_agent
from app.agents.feedback_router import feedback_router
from app.agents.canvas_builder import canvas_builder_agent


def has_feedback_requests(state: ResearchState) -> str:
    if state.get("feedback_requests") and state["round"] < 2:
        return "has_feedback"
    return "no_feedback"


def build_graph() -> StateGraph:
    graph = StateGraph(ResearchState)

    # Add nodes
    graph.add_node("orchestrator", orchestrator_agent)
    graph.add_node("researcher", research_agent)
    graph.add_node("image_finder", image_agent)
    graph.add_node("fact_checker", fact_checker_agent)
    graph.add_node("feedback_router", feedback_router)
    graph.add_node("canvas_builder", canvas_builder_agent)

    # Entry point
    graph.set_entry_point("orchestrator")

    # Round 1: Fan-out
    graph.add_edge("orchestrator", "researcher")
    graph.add_edge("orchestrator", "image_finder")
    graph.add_edge("orchestrator", "fact_checker")

    # Agents → Feedback Router
    graph.add_edge("researcher", "feedback_router")
    graph.add_edge("image_finder", "feedback_router")
    graph.add_edge("fact_checker", "feedback_router")

    # Conditional: feedback or straight to canvas builder
    graph.add_conditional_edges(
        "feedback_router",
        has_feedback_requests,
        {
            "has_feedback": "researcher",
            "no_feedback": "canvas_builder",
        },
    )

    # Canvas builder → END
    graph.add_edge("canvas_builder", END)

    return graph.compile()


# Compiled graph instance
research_graph = build_graph()