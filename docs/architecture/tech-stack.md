# Technology Stack

## Summary

| Layer | Choice | Why |
|-------|--------|-----|
| Frontend | React 18 + tldraw v2 | Canvas + drawing + custom shapes, open source |
| State (FE) | tldraw store + Zustand | tldraw manages canvas, Zustand for app state |
| Backend | FastAPI (Python) | Async, streaming, easy LLM/agent integration |
| Agents | LangGraph | Multi-agent orchestration with parallel execution |
| LLM | Claude API (primary) | Strong structured output, good at research synthesis |
| Web Search | Tavily API | Purpose-built for AI research, clean JSON |
| Images | Unsplash API | High quality, generous free tier |
| Papers | Google Scholar + PubMed + ArXiv | Scientific depth |
| Database | PostgreSQL 16 | JSONB for boards, relational for metadata |
| Cache | Redis | Research result caching (24h TTL) |
| Hosting (FE) | Vercel | Easy deploy, edge CDN |
| Hosting (BE) | Railway or Fly.io | Python hosting, easy scale |
| Auth (later) | Clerk | Fast integration |

## Frontend: React + tldraw

**Why tldraw:**
- Infinite canvas with pan/zoom built-in
- Freehand drawing (pen, highlighter, eraser) native
- Custom shape system — we extend it for our card types
- Open source (Apache 2.0)
- Feels tactile and craft-like by default
- Active community and maintenance

**Alternatives rejected:**
- React Flow — no drawing, just node graphs
- Excalidraw — harder to add custom rich nodes (images, expandable content)
- Konva/Fabric.js — too low-level, would rebuild everything

## Backend: FastAPI + LangGraph

**Why FastAPI:**
- Native async/await — perfect for parallel agent execution
- `StreamingResponse` for SSE out of the box
- Python ecosystem for LLM tooling (langchain, langgraph, etc.)
- Fast enough for our scale
- Great developer experience

**Why LangGraph over alternatives:**
- StateGraph gives explicit control over agent flow
- Built-in parallel execution support
- Checkpointing (can resume failed research)
- Better than CrewAI for custom graph topologies
- Better than raw LangChain for multi-agent coordination

## MCP Integration

Each agent connects to external APIs via MCP servers:

| MCP Server | Used By | Purpose |
|------------|---------|---------|
| `tavily-mcp` | Research Agent | Web search optimized for AI |
| `wikipedia-mcp` | Research Agent | Structured knowledge |
| `unsplash-mcp` | Image Agent | High-quality images |
| `scholar-mcp` | Fact Checker | Academic papers |
| `pubmed-mcp` | Fact Checker | Biomedical research |
| `arxiv-mcp` | Fact Checker | Physics/CS preprints |

**Strategy**: Use community MCP servers where available, build custom ones where needed. Internal tools (layout algorithms) are plain Python functions, not MCP.

## Database: PostgreSQL

**Schema approach:**
- `boards` table: id, user_id, title, board_state (JSONB), created_at, updated_at
- `board_state` contains: nodes, positions, connections, drawings, annotations
- Atomic save/load — entire board state in one column

**Why not MongoDB:** PostgreSQL JSONB gives us the flexibility of document storage with relational querying for metadata. One fewer technology to manage.

## Cache: Redis

- Key: hash of (topic + subtopic + agent_type)
- Value: agent output (cards JSON)
- TTL: 24 hours
- Purpose: avoid re-researching identical subtopics across users/sessions