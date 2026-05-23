# Sprint 3: Feedback Round & Craft Experience (2 weeks)

## Goal
Implement hybrid feedback round between agents. Add drawing, connections, and annotations to canvas for the craft experience.

---

## Tickets

### S3-1: Feedback Router
**Points**: 8  
**Type**: Backend (Agent)

**TDD**:
- RED: `test_feedback_router_with_no_requests` — skips to canvas builder
- RED: `test_feedback_router_with_requests` — routes requests to correct agents
- RED: `test_feedback_round_max_two_rounds` — never exceeds 2 rounds

**Acceptance Criteria**:
- [ ] Collects feedback_requests from all agents after Round 1
- [ ] If no requests → routes directly to Canvas Builder
- [ ] If requests exist → re-invokes only targeted agents with context
- [ ] Hard cap at 2 rounds (no infinite loops)
- [ ] Agents in Round 2 receive original output + feedback context

---

### S3-2: Agent Feedback Request Format
**Points**: 3  
**Type**: Backend

**TDD**:
- RED: `test_agent_emits_feedback_request` — agent output includes optional feedback_requests array
- RED: `test_feedback_request_schema` — validates from, to, request, context fields

**Acceptance Criteria**:
- [ ] Each agent can optionally emit `feedback_requests` in output
- [ ] Schema: `{from, to, request, context}`
- [ ] Research Agent can request fact verification
- [ ] Fact Checker can request more context from Research Agent
- [ ] Image Agent can request concept clarification

---

### S3-3: Canvas Builder Agent
**Points**: 5  
**Type**: Backend (Agent)

**TDD**:
- RED: `test_canvas_builder_produces_positions` — all cards get x,y positions
- RED: `test_canvas_builder_groups_related` — related cards are clustered spatially
- RED: `test_canvas_builder_suggests_connections` — outputs connection edges

**Acceptance Criteria**:
- [ ] Receives all cards from both rounds
- [ ] Assigns positions using force-directed layout (related items cluster)
- [ ] Suggests connections between related cards
- [ ] Groups cards by subtopic
- [ ] Output: canvas JSON with nodes, connections, groups

---

### S3-4: Freehand Drawing Layer
**Points**: 5  
**Type**: Frontend

**TDD**:
- RED: Drawing tool creates freehand strokes on canvas
- RED: Strokes persist in canvas state
- RED: Eraser tool removes strokes

**Acceptance Criteria**:
- [ ] Pen tool — freehand drawing (multiple colors)
- [ ] Highlighter tool — semi-transparent strokes
- [ ] Eraser tool
- [ ] Drawings coexist with card nodes (same canvas layer)
- [ ] tldraw's built-in drawing tools activated and styled

---

### S3-5: Connection Arrows
**Points**: 5  
**Type**: Frontend

**TDD**:
- RED: Click card A → click card B → arrow connects them
- RED: Arrow has optional label
- RED: Deleting a card removes its connections

**Acceptance Criteria**:
- [ ] Connection mode: click source → click target → arrow drawn
- [ ] Optional text label on connection
- [ ] Arrows are selectable and deletable
- [ ] AI-suggested connections render but user can delete/add more

---

### S3-6: Text Annotation Tool
**Points**: 3  
**Type**: Frontend

**TDD**:
- RED: Click anywhere → text input appears → type → text persists on canvas
- RED: Text is movable and deletable

**Acceptance Criteria**:
- [ ] Click on empty canvas space → add text note
- [ ] Text notes are draggable
- [ ] Handwriting-style font option for craft feel
- [ ] Different sizes (heading, body, small)

---

### S3-7: Color Palette & Pen Settings
**Points**: 2  
**Type**: Frontend

**TDD**:
- RED: Selecting color changes pen/highlighter color
- RED: Selecting thickness changes stroke width

**Acceptance Criteria**:
- [ ] 6-8 color options
- [ ] 3 thickness options (thin, medium, thick)
- [ ] Persists selection during session

---

### S3-8: E2E Test — Feedback + Drawing
**Points**: 3  
**Type**: Test

**TDD**:
- RED: Verify feedback round produces additional cards when needed
- RED: Verify drawing tools create visible strokes

**Acceptance Criteria**:
- [ ] Integration test: graph with feedback request produces more cards in Round 2
- [ ] E2E: select pen tool, draw on canvas, verify stroke exists

---

## Sprint 3 Definition of Done
- [ ] Hybrid feedback round working (agents request help from each other)
- [ ] Drawing, highlighting, erasing on canvas
- [ ] Connection arrows between cards
- [ ] Text annotations anywhere on canvas
- [ ] Feels like crafting — draw, connect, annotate freely
- [ ] All tests green