# System Architecture Overview

## High-Level Architecture

```mermaid
graph TD
    subgraph Frontend ["Frontend (React + tldraw)"]
        UI["Infinite Canvas UI"]
        PromptBar["Prompt Input Bar"]
        DrawLayer["Drawing Layer\n(pen, highlighter, text)"]
        CardNodes["Card Nodes\n(concept, fact, image, study)"]
        Toolbar["Toolbar\n(connect, annotate, export)"]
    end

    subgraph Backend ["FastAPI Backend"]
        API["REST API + SSE Streaming"]
        BoardSvc["Board Service\n(save/load)"]
    end

    subgraph AgentLayer ["LangGraph Agent System"]
        Orch["Orchestrator Agent\n⚡ Breaks topic → subtasks"]
        
        subgraph Round1 ["Round 1: Parallel Fan-out"]
            RA["Research Agent\n📚 Concepts & summaries"]
            IA["Image Agent\n🖼️ Visual search"]
            FC["Fact Checker Agent\n🔬 Verify & cite"]
        end
        
        FR["Feedback Router\n🔄 Routes inter-agent requests"]
        
        subgraph Round2 ["Round 2: Feedback (optional)"]
            RA2["Research Agent\n(with feedback context)"]
            IA2["Image Agent\n(with feedback context)"]
            FC2["Fact Checker Agent\n(with feedback context)"]
        end
        
        CB["Canvas Builder Agent\n📐 Layout & grouping"]
    end

    subgraph MCP ["MCP Servers (External Tools)"]
        Tavily["tavily-mcp\n(web search)"]
        Wiki["wikipedia-mcp\n(knowledge)"]
        Unsplash["unsplash-mcp\n(images)"]
        ImgSearch["image-search-mcp\n(diagrams)"]
        Scholar["scholar-mcp\n(papers)"]
        PubMed["pubmed-mcp\n(biomedical)"]
        ArXiv["arxiv-mcp\n(preprints)"]
    end

    subgraph Storage ["Data Layer"]
        PG[("PostgreSQL\n(boards + metadata)")]
        Redis["Redis\n(research cache, 24h TTL)"]
    end

    %% Frontend → Backend
    PromptBar -->|"user prompt"| API
    API -->|"SSE: cards stream in"| UI
    UI -->|"save board state"| BoardSvc

    %% Backend → Agent System
    API -->|"invoke graph"| Orch

    %% Agent Flow: Round 1
    Orch -->|"subtasks"| RA & IA & FC

    %% Agents → MCP tools
    RA --> Tavily & Wiki
    IA --> Unsplash & ImgSearch
    FC --> Scholar & PubMed & ArXiv

    %% Round 1 → Feedback Router
    RA & IA & FC -->|"cards + feedback requests"| FR

    %% Feedback Router decision
    FR -->|"has requests"| RA2 & IA2 & FC2
    FR -->|"no requests"| CB

    %% Round 2 → Canvas Builder
    RA2 & IA2 & FC2 --> CB

    %% Canvas Builder output
    CB -->|"canvas JSON\n(positions, connections, groups)"| API

    %% Storage connections
    BoardSvc --> PG
    RA & FC --> Redis
    RA2 & FC2 --> Redis
```

## Data Flow

1. **User types prompt** → sent to FastAPI backend
2. **Orchestrator Agent** breaks topic into subtasks (concepts, facts, images, studies)
3. **Round 1 — Parallel fan-out**:
   - Research Agent → finds concepts & summaries via Tavily/Wikipedia
   - Image Agent → finds relevant visuals via Unsplash/image search
   - Fact Checker → validates claims via Scholar/PubMed/ArXiv
   - Each agent produces cards AND optional feedback requests
4. **Results stream to frontend** via SSE as each agent completes (cards appear progressively)
5. **Feedback Router** checks for inter-agent requests:
   - If requests exist → re-invokes targeted agents with additional context (Round 2)
   - If no requests → skips to Canvas Builder
6. **Round 2 (optional)** — Targeted agents run again with feedback context, produce refined/additional cards
7. **Canvas Builder Agent** receives all cards, arranges into spatial layout (positions, connections, groups)
8. **Frontend renders** canvas JSON → user sees cards on infinite canvas
9. **User interacts** — drags, draws, connects, annotates
10. **Board state auto-saved** to PostgreSQL as JSONB

## Key Architectural Properties

- **Parallel execution** — Agents run concurrently, not sequentially
- **Hybrid feedback** — One optional feedback round for inter-agent communication (max 2 rounds, no infinite loops)
- **Streaming** — Cards appear progressively (1-2s apart) via SSE, not all at once
- **Specialized agents** — Each agent has focused prompt, own tools, own MCP connections
- **Extensible** — Add new agents without changing existing ones (just add node + edges)
- **Cached** — Repeated subtopics served from Redis (24h TTL), reducing cost and latency
- **Graceful degradation** — If one agent fails, others still produce cards (partial results OK)
