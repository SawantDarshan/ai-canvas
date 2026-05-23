# ADR-003: Multi-Agent Orchestration via LangGraph

## Status
Accepted

## Context
Need specialized research capabilities per domain (images, facts, general research). Each domain has different tools, prompts, and quality criteria. A single LLM call with all tools would degrade in quality.

## Decision
Use LangGraph StateGraph with specialized agents, each with own tools/MCP connections. Orchestrator fans out to parallel agents, results merge at Canvas Builder.

## Alternatives Considered
- **Single LLM with all tools** — Simpler, but tool selection degrades with 10+ tools. Can't specialize system prompts per domain.
- **LangChain sequential chain** — No parallelism, no conditional routing, no shared state.
- **CrewAI** — Good multi-agent framework, but less control over graph flow and state management than LangGraph. Harder to implement custom streaming.
- **AutoGen** — Microsoft's multi-agent, but conversation-based (agents talk to each other). Our use case is more structured fan-out/fan-in.

## Consequences
- **Positive**: Each agent is focused with specialized prompts. Parallel execution (3x faster than sequential). Easy to add new agents. MCP gives clean tool abstraction. Checkpointing for resilience.
- **Negative**: More complex to debug (distributed agent state). LangGraph learning curve. More code than a single chain.

## Trade-offs
Complexity of multi-agent coordination is accepted in exchange for research depth, parallel speed, and extensibility. The structured graph (not free-form agent chat) keeps complexity manageable.