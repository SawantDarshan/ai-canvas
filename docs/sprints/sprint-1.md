# Sprint 1: First Vertical Slice (2 weeks)

## Goal
Type a topic → see research cards appear on canvas. End-to-end working feature.

---

## Tickets

### S1-1: Research API Endpoint
**Points**: 3  
**Type**: Backend

**Description**: POST `/api/research` accepts a topic, returns structured cards JSON.

**TDD**:
- RED: `test_research_endpoint_returns_cards` — POST topic, assert 200 + cards array in response
- RED: `test_research_endpoint_validates_input` — empty topic returns 422

**Acceptance Criteria**:
- [ ] `POST /api/research` with `{"topic": "..."}` body
- [ ] Returns `{"cards": [...]}` with card objects
- [ ] Input validation (topic required, max 200 chars)
- [ ] Returns mock data initially (real agents in S1-3)

---

### S1-2: Prompt Bar UI
**Points**: 3  
**Type**: Frontend

**Description**: Centered prompt input bar. User types topic, hits enter/button, triggers API call.

**TDD**:
- RED: Component renders input + submit button
- RED: On submit, calls API with topic text
- RED: Shows loading state while waiting

**Acceptance Criteria**:
- [ ] Minimal, centered input field (like a search bar)
- [ ] Submit on Enter or button click
- [ ] Loading indicator while research runs
- [ ] Error state if API fails

---

### S1-3: Orchestrator Agent
**Points**: 5  
**Type**: Backend (Agent)

**Description**: Takes user topic, breaks into 4-6 subtopics for other agents.

**TDD**:
- RED: `test_orchestrator_produces_subtopics` — given "photosynthesis", returns list of subtopics
- RED: `test_orchestrator_handles_vague_topics` — given "stuff", still produces meaningful subtopics
- (Use mocked LLM responses for deterministic tests)

**Acceptance Criteria**:
- [ ] Receives topic string
- [ ] Returns 4-6 structured subtopics
- [ ] Each subtopic has: title, search_query, card_type_hint
- [ ] Works with mocked LLM (real LLM call behind feature flag)

---

### S1-4: Research Agent
**Points**: 8  
**Type**: Backend (Agent)

**Description**: Takes subtopics, researches each via Tavily/Wikipedia MCP, produces concept cards.

**TDD**:
- RED: `test_research_agent_produces_concept_cards` — given subtopics, returns concept cards with title/body/source
- RED: `test_research_agent_handles_mcp_failure` — if Tavily fails, returns partial results (not crash)
- RED: `test_research_agent_card_schema` — output matches Card schema

**Acceptance Criteria**:
- [ ] Connects to tavily-mcp for web search
- [ ] Produces concept cards with: type, title, body, source_url
- [ ] Handles MCP tool failures gracefully
- [ ] Respects rate limits

---

### S1-5: LangGraph Integration
**Points**: 5  
**Type**: Backend

**Description**: Wire Orchestrator → Research Agent into LangGraph StateGraph. API endpoint invokes graph.

**TDD**:
- RED: `test_graph_execution_produces_cards` — invoke graph with topic, get cards in final state
- RED: `test_graph_state_transitions` — verify state moves through expected nodes

**Acceptance Criteria**:
- [ ] StateGraph with orchestrator → researcher → END
- [ ] API endpoint invokes graph and returns results
- [ ] Graph state contains all produced cards

---

### S1-6: Render Cards on Canvas
**Points**: 5  
**Type**: Frontend

**Description**: When API returns cards, render them as custom tldraw shapes on the canvas.

**TDD**:
- RED: Given cards JSON, shapes appear in tldraw store
- RED: Each card type renders correct visual (title + body)
- RED: Cards are draggable after rendering

**Acceptance Criteria**:
- [ ] API response cards → tldraw custom shapes
- [ ] Cards positioned in a simple grid initially
- [ ] Each card shows title and body text
- [ ] Cards are draggable, selectable

---

### S1-7: E2E Test — Full Flow
**Points**: 3  
**Type**: Test

**Description**: Playwright test for the complete flow.

**TDD**:
- RED: Type topic in prompt bar → wait → verify cards appear on canvas

**Acceptance Criteria**:
- [ ] Playwright test: navigate to app, type "photosynthesis", verify ≥3 cards appear
- [ ] Test uses mocked backend (no real API calls in CI)

---

## Sprint 1 Definition of Done
- [ ] User can type a topic and see research cards on canvas
- [ ] All tests green (unit + integration + E2E)
- [ ] Cards are draggable on infinite canvas
- [ ] Works with mocked LLM (real LLM behind env flag)