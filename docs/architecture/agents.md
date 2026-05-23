# Multi-Agent Design (LangGraph)

## Agent Architecture

Each agent is a node in a LangGraph StateGraph with its own:
- **System prompt** — specialized for its task
- **Tools** — external MCP servers or internal functions
- **Output schema** — typed card output

## Graph Structure (Hybrid: Fan-out + One Feedback Round)

```python
from langgraph.graph import StateGraph, END
from typing import TypedDict

class ResearchState(TypedDict):
    topic: str
    sub_topics: list[str]
    research_cards: list[dict]
    image_cards: list[dict]
    fact_cards: list[dict]
    feedback_requests: list[dict]  # inter-agent requests
    round: int  # 1 = initial, 2 = feedback
    canvas_output: dict  # final layout JSON

graph = StateGraph(ResearchState)

graph.add_node("orchestrator", orchestrator_agent)
graph.add_node("researcher", research_agent)
graph.add_node("image_finder", image_agent)
graph.add_node("fact_checker", fact_checker_agent)
graph.add_node("feedback_router", feedback_router)  # routes feedback requests
graph.add_node("canvas_builder", canvas_builder_agent)

graph.set_entry_point("orchestrator")

# ROUND 1: Fan-out — orchestrator → 3 agents in parallel
graph.add_edge("orchestrator", "researcher")
graph.add_edge("orchestrator", "image_finder")
graph.add_edge("orchestrator", "fact_checker")

# After Round 1: agents submit results + optional feedback requests
graph.add_edge("researcher", "feedback_router")
graph.add_edge("image_finder", "feedback_router")
graph.add_edge("fact_checker", "feedback_router")

# ROUND 2: Feedback router dispatches requests to relevant agents
# If no feedback requests → skip straight to canvas builder
graph.add_conditional_edges(
    "feedback_router",
    has_feedback_requests,
    {
        True: "researcher",   # re-runs agents that received requests
        False: "canvas_builder"
    }
)

# After Round 2: straight to canvas builder (no more loops)
# (round check prevents infinite loops — max 2 rounds)
graph.add_edge("canvas_builder", END)
```

### How the Feedback Round Works

1. **Round 1 (Fan-out)**: All agents run in parallel, produce cards, and optionally emit `feedback_requests`:
   ```json
   {
     "from": "fact_checker",
     "to": "researcher",
     "request": "Need more context on 'Bell inequality violations' to verify claim",
     "context": { "claim": "..." }
   }
   ```

2. **Feedback Router**: Collects all requests, groups by target agent, and re-invokes only the agents that received requests with the additional context.

3. **Round 2 (Feedback)**: Targeted agents run again with the feedback context, produce additional/refined cards. No further feedback allowed (hard stop at round 2).

4. **Canvas Builder**: Receives all cards from both rounds, builds layout.

### Benefits of This Approach
- **Quality boost**: Fact Checker can ask Research Agent for more context before finalizing
- **No infinite loops**: Hard cap at 2 rounds
- **Predictable latency**: At most 2x the single-round time
- **Most requests skip Round 2**: If no agent needs help, goes straight to canvas builder

## Agent Specifications

### Orchestrator Agent

**Role**: Break topic into subtasks and route to specialized agents.

**Input**: Raw user prompt (e.g., "quantum entanglement")

**Output**: Structured subtopics added to state:
```json
{
  "sub_topics": [
    "definition and basic principles",
    "EPR paradox and Bell's theorem",
    "experimental verification",
    "applications in quantum computing",
    "common misconceptions"
  ]
}
```

**Tools**: None (pure LLM reasoning)

---

### Research Agent

**Role**: Deep research on concepts — explanations, summaries, key ideas.

**Tools (MCP)**:
- `tavily-mcp` — web search with AI-optimized results
- `wikipedia-mcp` — structured knowledge lookup

**Output**: Array of concept/summary cards:
```json
{
  "type": "concept",
  "title": "Bell's Theorem",
  "body": "Proves that no local hidden variable theory can reproduce all predictions of quantum mechanics...",
  "source_url": "https://...",
  "relevance_score": 0.95
}
```

---

### Image Agent

**Role**: Find the best visual representation for each subtopic.

**Tools (MCP)**:
- `unsplash-mcp` — high-quality photography
- `image-search-mcp` — diagrams, scientific visualizations

**Output**: Array of image cards:
```json
{
  "type": "image",
  "title": "Entangled photon pairs diagram",
  "image_url": "https://...",
  "caption": "Visualization of correlated photon spin states",
  "source": "Unsplash / University of Vienna"
}
```

---

### Fact Checker Agent

**Role**: Find verified scientific facts, cite papers, validate claims.

**Tools (MCP)**:
- `scholar-mcp` — Google Scholar search
- `pubmed-mcp` — biomedical/science papers
- `arxiv-mcp` — physics/CS preprints

**Output**: Array of fact/study cards:
```json
{
  "type": "fact",
  "title": "Entanglement verified over 1,200 km",
  "body": "In 2017, Chinese satellite Micius demonstrated entanglement distribution over 1,200 km...",
  "citation": "Yin et al., Science, 2017",
  "doi": "10.1126/science.aan3211",
  "confidence": "high"
}
```

---

### Canvas Builder Agent

**Role**: Take all cards and arrange them into a spatial layout.

**Tools (Internal)**:
- `force_directed_layout` — position nodes with related items clustered
- `grid_layout` — fallback simple grid

**Output**: Canvas JSON with positions:
```json
{
  "nodes": [
    {
      "id": "card_1",
      "type": "concept",
      "position": { "x": 200, "y": 100 },
      "data": { "title": "...", "body": "..." }
    }
  ],
  "connections": [
    { "from": "card_1", "to": "card_3", "label": "leads to" }
  ],
  "groups": [
    { "label": "Fundamentals", "node_ids": ["card_1", "card_2"] }
  ]
}
```

## Streaming Strategy

Each agent streams results as they complete via callback:

```python
async def on_agent_output(card):
    # Send to frontend immediately via SSE
    await sse_stream.send(card)
    # Also accumulate in state for canvas builder
    state["research_cards"].append(card)
```

Cards appear on canvas 1-2s apart as agents find results. Canvas Builder runs last to suggest a layout, but user can ignore it and arrange freely.

## Adding New Agents

To add a new agent (e.g., "Quiz Generator"):
1. Define agent function with tools
2. Add node to graph: `graph.add_node("quiz_gen", quiz_agent)`
3. Add edges from orchestrator and to canvas_builder
4. Define output card type
5. Update frontend to render new card type