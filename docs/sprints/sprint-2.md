# Sprint 2: All Agents + Streaming (2 weeks)

## Goal
All research agents active (images, facts), cards stream in progressively via SSE, multiple card types with distinct visuals.

---

## Tickets

### S2-1: Image Agent
**Points**: 5  
**Type**: Backend (Agent)

**TDD**:
- RED: `test_image_agent_returns_image_cards` — given subtopics, returns cards with image_url + caption
- RED: `test_image_agent_fallback` — if Unsplash fails, returns placeholder/empty gracefully

**Acceptance Criteria**:
- [ ] Connects to unsplash-mcp
- [ ] Returns image cards: type, title, image_url, caption, source
- [ ] Searches for relevant diagrams/visuals per subtopic
- [ ] Graceful fallback on failure

---

### S2-2: Fact Checker Agent
**Points**: 8  
**Type**: Backend (Agent)

**TDD**:
- RED: `test_fact_checker_returns_cited_facts` — returns facts with citation + DOI
- RED: `test_fact_checker_confidence_scoring` — each fact has confidence (high/medium/low)
- RED: `test_fact_checker_mcp_integration` — calls scholar-mcp with correct queries

**Acceptance Criteria**:
- [ ] Connects to scholar-mcp, pubmed-mcp, arxiv-mcp
- [ ] Returns fact cards: type, title, body, citation, doi, confidence
- [ ] Assigns confidence level based on source quality
- [ ] Handles no-results gracefully (returns empty, not error)

---

### S2-3: Parallel Agent Execution in Graph
**Points**: 5  
**Type**: Backend

**TDD**:
- RED: `test_all_agents_run_parallel` — graph executes all 3 agents, total time ≈ max(individual times) not sum
- RED: `test_graph_produces_all_card_types` — final state has concept + image + fact cards

**Acceptance Criteria**:
- [ ] Graph fans out to researcher, image_finder, fact_checker in parallel
- [ ] All results merge into shared state
- [ ] Partial failure (one agent fails) doesn't block others

---

### S2-4: SSE Streaming Endpoint
**Points**: 5  
**Type**: Backend

**TDD**:
- RED: `test_sse_streams_multiple_events` — endpoint yields cards as separate SSE events
- RED: `test_sse_event_format` — each event is `data: {json}\n\n` format
- RED: `test_sse_streams_as_agents_complete` — events arrive progressively, not all at end

**Acceptance Criteria**:
- [ ] `GET /api/research/stream?topic=...` returns SSE stream
- [ ] Each card emitted as separate `data:` event
- [ ] Events fire as each agent produces results (not batched)
- [ ] Stream ends with `event: done` signal

---

### S2-5: Frontend SSE Consumer
**Points**: 5  
**Type**: Frontend

**TDD**:
- RED: Hook connects to SSE endpoint and receives events
- RED: Each received card is added to tldraw canvas
- RED: Cards appear one by one with animation

**Acceptance Criteria**:
- [ ] `useResearchStream` hook manages SSE connection
- [ ] Cards render on canvas as they arrive (progressive)
- [ ] Drop-in animation (subtle scale/fade) for craft feel
- [ ] Connection error handling + retry

---

### S2-6: Card Type Visuals
**Points**: 5  
**Type**: Frontend

**TDD**:
- RED: Concept card renders with blue border + text
- RED: Fact card renders with green border + citation
- RED: Image card renders with image + caption
- RED: Study card renders with purple border + DOI link

**Acceptance Criteria**:
- [ ] 4 distinct card visual styles (concept, fact, image, study)
- [ ] Each type has unique color/border/layout
- [ ] Image cards load and display images
- [ ] Source links are clickable (open in new tab)

---

### S2-7: E2E Test — Streaming + Card Types
**Points**: 3  
**Type**: Test

**TDD**:
- RED: Playwright — type topic, verify cards appear progressively (not all at once)
- RED: Verify multiple card types are present

**Acceptance Criteria**:
- [ ] E2E test confirms streaming behavior
- [ ] At least 2 different card types render correctly

---

## Sprint 2 Definition of Done
- [ ] All 3 agents producing cards (research, image, fact)
- [ ] Cards stream in progressively via SSE
- [ ] 4 card types with distinct visual styles
- [ ] All tests green
- [ ] Demo: type topic → watch cards drop in one by one with different styles