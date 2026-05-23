# Product Roadmap & Sprint Plan

## Approach

- **TDD (Test-Driven Development)**: Every feature starts with a failing test, then implementation, then refactor
- **API + UI in parallel**: Each sprint delivers a working vertical slice (backend API + frontend UI) so changes are testable end-to-end
- **2-week sprints** (10 working days each)
- **Sprint 0** is a 1-week spike/setup sprint

---

## Sprint Overview

| Sprint | Duration | Theme | Deliverable |
|--------|----------|-------|-------------|
| 0 | 1 week | Setup & Spikes | Repo, CI, tldraw spike, LangGraph spike |
| 1 | 2 weeks | First Vertical Slice | Prompt → Orchestrator → Research Agent → cards on canvas |
| 2 | 2 weeks | All Agents | Image + Fact Checker agents, SSE streaming, card types |
| 3 | 2 weeks | Feedback & Craft | Hybrid feedback round, drawing layer, connections |
| 4 | 2 weeks | Persistence & Depth | Save/load boards, "go deeper", caching |
| 5 | 2 weeks | Polish & Launch | Export, onboarding, error handling, deploy |

**Total: ~11 weeks to MVP**

---

## TDD Workflow (every ticket)

```
1. Write failing test (red)
2. Write minimal code to pass (green)
3. Refactor (clean)
4. Commit
```

### Test Strategy by Layer

| Layer | Test Type | Tools |
|-------|-----------|-------|
| Backend API | Integration tests | pytest + httpx (async) |
| Agents | Unit tests (mocked LLM/MCP) | pytest + unittest.mock |
| LangGraph flow | Graph execution tests | LangGraph test utilities |
| Frontend components | Component tests | Vitest + React Testing Library |
| E2E | Full flow tests | Playwright |

---

## Vertical Slice Principle

Every sprint delivers **both API and UI** for the same feature:

```
Sprint 1 Example:
├── Backend: POST /research → returns cards JSON
├── Frontend: Prompt bar → calls API → renders cards on canvas
├── Test: E2E test — type prompt, verify cards appear
```

This means at the end of every sprint, you can demo a working feature.