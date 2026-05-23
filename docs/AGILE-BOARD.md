# Agile Board — Deep Research Canvas

> Last updated: 2025-05-21

---

## ✅ Done

| Ticket | Title | Sprint | Notes |
|--------|-------|--------|-------|
| S0-1 | Monorepo Setup | 0 | frontend/ + backend/ structure, package.json, pyproject.toml, .env.example, README |
| S0-3 | tldraw Custom Shape Spike | 0 | ResearchCardShape with title, body, image, cardType. Renders in canvas. |
| S0-4 | LangGraph Multi-Agent Spike | 0 | StateGraph with orchestrator → researcher/image/fact_checker → feedback_router → canvas_builder. Mock agents. |
| S0-5 | FastAPI SSE Spike | 0 | SSE streaming endpoint at `/api/research/stream`. Non-streaming POST at `/api/research`. |
| — | Docker Build Fix | 0 | Fixed tsconfig project references + shape prop types. Both images build. |
| — | Google Analytics (GA4) | 1 | Added GA4 tracking (G-5ZW4HY4SS6) to index.html for prompts.win |
| — | Arrow Connections | 2 | Backend generates connections, frontend draws tldraw arrows between cards |
| — | Card Edit Button | 2 | Edit button on cards opens inline editor for title/body |
| — | Card Visual Redesign | 2 | Larger images/SVGs (60% of card), smaller text, research aesthetic |

---

## 🚫 Skipped

| Ticket | Title | Sprint | Reason |
|--------|-------|--------|--------|
| S0-2 | CI Pipeline (GitHub Actions) | 0 | Not needed for now |

---

## 🏗️ In Progress

| Ticket | Title | Sprint | Status |
|--------|-------|--------|--------|
| S1-1 | Image Cascade Strategy | 1 | Wikipedia API → Mermaid diagram → SVG placeholder. On-demand AI gen via Pollinations.ai |
| — | — | — | No items in progress |

---

## 📋 Backlog (Sprint 1 — First Vertical Slice)

| Ticket | Title | Points | Description |
|--------|-------|--------|-------------|
| S1-1 | Prompt Bar UI | 3 | Input bar at top/bottom of canvas. User types topic, hits enter/submit. |
| S1-2 | Connect Prompt → API | 3 | Frontend calls `POST /api/research` with topic, receives cards JSON. |
| S1-3 | Render Cards on Canvas | 5 | Take API response cards and programmatically add ResearchCardShapes to tldraw canvas. |
| S1-4 | SSE Streaming Integration | 5 | Switch to `/api/research/stream`, render cards as they arrive via SSE. |
| S1-5 | Wire Agents to Real LLM | 5 | Replace mock agents with actual LLM calls (OpenAI/Anthropic). |
| S1-6 | Backend Integration Tests | 3 | pytest tests for /api/research endpoint with mocked agents. |
| S1-7 | Frontend Component Tests | 3 | Vitest tests for prompt bar and card rendering. |

---

## 📋 Backlog (Sprint 2 — All Agents)

| Ticket | Title | Points | Description |
|--------|-------|--------|-------------|
| S2-1 | Image Agent (real) | 5 | Search/generate images for subtopics |
| S2-2 | Fact Checker Agent (real) | 5 | Verify claims, add confidence scores |
| S2-3 | Multiple Card Types UI | 3 | Visual distinction: concept, fact, image, study cards |
| S2-4 | SSE Progress Indicators | 2 | Show which agent is working, loading states |

---

## 📋 Backlog (Sprint 3 — Feedback & Craft)

| Ticket | Title | Points | Description |
|--------|-------|--------|-------------|
| S3-1 | Hybrid Feedback Round | 5 | Agents request clarification, user responds, agents refine |
| S3-2 | Drawing Layer | 5 | Freehand drawing, annotations on canvas |
| S3-3 | Card Connections | 3 | Draw lines/arrows between cards to show relationships |

---

## 📋 Backlog (Sprint 4 — Persistence & Depth)

| Ticket | Title | Points | Description |
|--------|-------|--------|-------------|
| S4-1 | Save/Load Boards | 5 | Persist canvas state to backend |
| S4-2 | "Go Deeper" on Card | 5 | Click card → agents research that subtopic further |
| S4-3 | Caching Layer | 3 | Cache research results to avoid redundant API calls |

---

## 📋 Backlog (Sprint 5 — Polish & Launch)

| Ticket | Title | Points | Description |
|--------|-------|--------|-------------|
| S5-1 | Export (PDF/Image) | 3 | Export canvas as shareable artifact |
| S5-2 | Onboarding Flow | 3 | First-time user experience |
| S5-3 | Error Handling & Retry | 3 | Graceful failures, retry logic |
| S5-4 | Deploy (Docker Compose → Cloud) | 5 | Production deployment |

---

## ✅ Completion Checklist

### Sprint 0 — Setup & Spikes
- [x] Monorepo structure (frontend/ + backend/)
- [x] package.json with workspace scripts
- [x] pyproject.toml with pytest configured
- [x] .env.example with API keys listed
- [x] README with setup instructions
- [x] Docker Compose builds both services
- [x] Custom ResearchCardShape renders in tldraw
- [x] Card displays: title, body, optional image, cardType
- [x] LangGraph StateGraph with orchestrator → parallel agents → feedback → canvas_builder
- [x] Agents modify shared state (mock implementations)
- [x] FastAPI SSE endpoint streams JSON events
- [x] Non-streaming POST /api/research endpoint works
- [ ] CI Pipeline (GitHub Actions) — SKIPPED

### Sprint 1 — First Vertical Slice
- [x] Prompt bar UI in frontend
- [x] Frontend calls POST /api/research with topic
- [x] Cards rendered on canvas from API response (grid layout)
- [x] Backend returns cards in frontend-friendly format
- [x] SSE streaming integration (cards appear as they arrive)
- [x] Agents wired to real LLM (Groq)
- [x] Backend integration tests
- [x] Frontend component tests

---

## 🎯 Working Features Right Now

| Feature | Status | How to Test |
|---------|--------|-------------|
| tldraw canvas with custom ResearchCardShape | ✅ | `cd frontend && npm run dev` → opens canvas |
| Cards are draggable, selectable, deletable | ✅ | Interact with cards on canvas |
| Backend health endpoint | ✅ | `curl http://localhost:8000/api/health` |
| POST /api/research (mock agents) | ✅ | `curl -X POST http://localhost:8000/api/research -H "Content-Type: application/json" -d '{"topic":"quantum physics"}'` |
| GET /api/research/stream (SSE, mock agents) | ✅ | `curl http://localhost:8000/api/research/stream?topic=quantum` |
| Docker Compose builds both images | ✅ | `docker compose build` |
| Docker Compose runs full stack | ✅ | `docker compose up` → frontend on :80, backend on :8000 |

### ⚠️ Not Yet Working
| Feature | Blocker |
|---------|---------|
| — | Sprint 1 complete! All features working with Groq LLM. |
