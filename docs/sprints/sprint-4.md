# Sprint 4: Persistence & Depth (2 weeks)

## Goal
Save/load boards, "go deeper" on any card (recursive research), and research caching.

---

## Tickets

### S4-1: Board Save API
**Points**: 5  
**Type**: Backend

**TDD**:
- RED: `test_save_board` — POST board state JSON, returns board_id
- RED: `test_save_board_validates_schema` — rejects malformed board state
- RED: `test_autosave_updates_existing` — PUT with board_id updates, not creates

**Acceptance Criteria**:
- [ ] `POST /api/boards` — create new board, returns id
- [ ] `PUT /api/boards/:id` — update existing board
- [ ] Board state stored as JSONB in PostgreSQL
- [ ] Metadata: title (from topic), created_at, updated_at

---

### S4-2: Board Load & List API
**Points**: 3  
**Type**: Backend

**TDD**:
- RED: `test_load_board` — GET board by id returns full state
- RED: `test_list_boards` — GET /boards returns list with metadata
- RED: `test_load_nonexistent_board` — returns 404

**Acceptance Criteria**:
- [ ] `GET /api/boards/:id` — returns full board state
- [ ] `GET /api/boards` — returns list (id, title, updated_at)
- [ ] Ordered by last updated

---

### S4-3: Frontend Auto-save
**Points**: 5  
**Type**: Frontend

**TDD**:
- RED: Board state saves after user stops interacting (debounced)
- RED: Save indicator shows "saving..." / "saved"
- RED: On page load with board_id, loads existing board

**Acceptance Criteria**:
- [ ] Auto-save debounced (2s after last change)
- [ ] Visual indicator: saving / saved / error
- [ ] Captures full tldraw state (nodes, drawings, connections)
- [ ] URL updates with board_id after first save

---

### S4-4: Board Dashboard
**Points**: 5  
**Type**: Frontend

**TDD**:
- RED: Dashboard renders list of saved boards
- RED: Clicking a board navigates to canvas with that board loaded
- RED: "New board" button creates fresh canvas

**Acceptance Criteria**:
- [ ] `/dashboard` route shows saved boards as cards
- [ ] Each card: title, last edited date, preview (optional)
- [ ] Click → navigates to `/board/:id`
- [ ] "New Research" button → fresh canvas with prompt bar

---

### S4-5: "Go Deeper" on Card
**Points**: 8  
**Type**: Full Stack

**TDD**:
- RED: `test_go_deeper_invokes_graph_with_subtopic` — re-runs research on card's topic
- RED: Frontend: right-click card → "Go Deeper" → new cards appear near original
- RED: New cards are visually linked to parent card

**Acceptance Criteria**:
- [ ] Right-click/button on any card → "Go Deeper"
- [ ] Triggers new research graph execution on that card's topic
- [ ] New cards stream in via SSE and position near parent
- [ ] Auto-connection drawn from parent to children
- [ ] Works recursively (can go deeper on deeper cards)

---

### S4-6: Redis Research Cache
**Points**: 5  
**Type**: Backend

**TDD**:
- RED: `test_cache_hit` — second request for same topic returns cached results instantly
- RED: `test_cache_miss` — new topic runs full research
- RED: `test_cache_ttl` — expired cache triggers fresh research

**Acceptance Criteria**:
- [ ] Cache key: hash(topic + agent_type)
- [ ] Cache value: agent output (cards JSON)
- [ ] TTL: 24 hours
- [ ] Cache hit skips LLM/MCP calls entirely
- [ ] Cache miss runs normal flow and stores result

---

### S4-7: E2E Test — Save/Load + Go Deeper
**Points**: 3  
**Type**: Test

**TDD**:
- RED: Create board → navigate away → return → board state preserved
- RED: Go deeper on card → new cards appear

**Acceptance Criteria**:
- [ ] E2E: full save/load cycle works
- [ ] E2E: go deeper produces child cards

---

## Sprint 4 Definition of Done
- [ ] Boards persist across sessions (auto-save + load)
- [ ] Dashboard lists all saved boards
- [ ] "Go Deeper" drills into any card recursively
- [ ] Redis cache reduces repeated research costs
- [ ] All tests green