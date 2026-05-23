# Sprint 0: Setup & Spikes (1 week)

## Goal
Validate technical feasibility of key choices and set up project infrastructure.

---

## Tickets

### S0-1: Monorepo Setup
**Points**: 2  
**Type**: Infra

**Acceptance Criteria**:
- [ ] Monorepo structure: `frontend/` (React + Vite) and `backend/` (FastAPI)
- [ ] `package.json` at root with workspace scripts
- [ ] `pyproject.toml` for backend with pytest configured
- [ ] `.env.example` with required API keys listed
- [ ] README with setup instructions

**TDD**: 
- Test: `npm run dev` starts frontend, `pytest` runs with 0 tests passing

---

### S0-2: CI Pipeline
**Points**: 2  
**Type**: Infra

**Acceptance Criteria**:
- [ ] GitHub Actions workflow: lint + test on push
- [ ] Frontend: ESLint + Vitest
- [ ] Backend: ruff lint + pytest
- [ ] Fails on test failure

**TDD**:
- Test: Push a failing test → CI fails. Fix it → CI passes.

---

### S0-3: tldraw Custom Shape Spike
**Points**: 5  
**Type**: Spike

**Goal**: Prove we can create a custom card shape in tldraw with title, body text, and image.

**Acceptance Criteria**:
- [ ] Custom `ResearchCardShape` renders in tldraw canvas
- [ ] Card displays: title (bold), body text, optional image
- [ ] Card is draggable, selectable, deletable
- [ ] Can programmatically add cards to canvas via code

**TDD**:
- Test (Vitest): `ResearchCardShape` component renders with given props
- Test (Vitest): Adding shape to tldraw store results in visible shape

**Spike output**: Document findings in `docs/spikes/tldraw-custom-shapes.md`

---

### S0-4: LangGraph Multi-Agent Spike
**Points**: 5  
**Type**: Spike

**Goal**: Prove we can run a simple 2-agent LangGraph graph with parallel execution and shared state.

**Acceptance Criteria**:
- [ ] StateGraph with orchestrator → 2 parallel agents → merge node
- [ ] Agents modify shared state
- [ ] Graph executes end-to-end with mocked LLM
- [ ] Can stream intermediate results via callback

**TDD**:
- Test (pytest): Graph execution with mocked agents produces expected state
- Test (pytest): Streaming callback fires for each agent output

**Spike output**: Document findings in `docs/spikes/langgraph-multi-agent.md`

---

### S0-5: FastAPI SSE Spike
**Points**: 3  
**Type**: Spike

**Goal**: Prove SSE streaming from FastAPI to React frontend works.

**Acceptance Criteria**:
- [ ] FastAPI endpoint streams JSON events via SSE
- [ ] React frontend connects to SSE and receives events
- [ ] Events render in UI as they arrive (not batched)

**TDD**:
- Test (pytest + httpx): SSE endpoint yields multiple events
- Test (Vitest): Component receives and renders streamed data

---

## Sprint 0 Definition of Done
- [ ] All spikes completed with documented findings
- [ ] CI pipeline green
- [ ] Team confident in tldraw, LangGraph, and SSE choices
- [ ] Any blockers identified and documented with alternatives