# Sprint 5: Polish & Launch (2 weeks)

## Goal
Production-ready polish: export, onboarding, error handling, keyboard shortcuts, deploy.

---

## Tickets

### S5-1: Export Board as Image/PDF
**Points**: 5  
**Type**: Frontend

**TDD**:
- RED: Export function produces PNG of canvas viewport
- RED: Export function produces PDF with all cards visible

**Acceptance Criteria**:
- [ ] "Export" button in toolbar
- [ ] Export as PNG (current viewport)
- [ ] Export as PDF (full board, auto-fitted)
- [ ] Includes drawings and annotations in export

---

### S5-2: Keyboard Shortcuts
**Points**: 3  
**Type**: Frontend

**TDD**:
- RED: Ctrl+Z undoes last action
- RED: Delete key removes selected item
- RED: +/- zooms in/out

**Acceptance Criteria**:
- [ ] Ctrl+Z / Ctrl+Y — undo/redo
- [ ] Delete/Backspace — remove selected
- [ ] +/- or Ctrl+scroll — zoom
- [ ] Space+drag — pan
- [ ] Escape — deselect / exit mode
- [ ] Shortcut hint tooltip on hover over toolbar items

---

### S5-3: Minimap
**Points**: 3  
**Type**: Frontend

**TDD**:
- RED: Minimap renders in corner showing all nodes
- RED: Clicking minimap navigates to that area

**Acceptance Criteria**:
- [ ] Small overview in bottom-right corner
- [ ] Shows positions of all cards
- [ ] Click to navigate to area
- [ ] Toggleable (show/hide)

---

### S5-4: Onboarding Flow
**Points**: 5  
**Type**: Frontend

**TDD**:
- RED: First-time user sees onboarding tooltips
- RED: Onboarding dismisses and doesn't show again

**Acceptance Criteria**:
- [ ] First visit: guided tooltips (3-4 steps)
  - Step 1: "Type a topic to research"
  - Step 2: "Drag cards to arrange"
  - Step 3: "Draw and connect to build understanding"
  - Step 4: "Go deeper on any card"
- [ ] "Skip" option
- [ ] Stored in localStorage — doesn't repeat

---

### S5-5: Error Handling & Edge Cases
**Points**: 5  
**Type**: Full Stack

**TDD**:
- RED: API timeout shows user-friendly error
- RED: Partial agent failure still renders available cards
- RED: Network disconnect during SSE shows reconnect message

**Acceptance Criteria**:
- [ ] API errors → toast notification with retry option
- [ ] SSE disconnect → auto-reconnect with backoff
- [ ] Partial agent failure → show what succeeded + "some results unavailable" message
- [ ] Empty results → helpful message ("Try a more specific topic")
- [ ] Rate limit hit → queue message with ETA

---

### S5-6: Production Deploy
**Points**: 5  
**Type**: Infra

**TDD**:
- RED: Health check endpoint returns 200
- RED: Frontend builds without errors
- RED: E2E tests pass against staging

**Acceptance Criteria**:
- [ ] Frontend deployed to Vercel
- [ ] Backend deployed to Railway/Fly.io
- [ ] PostgreSQL provisioned (Railway/Supabase)
- [ ] Redis provisioned (Upstash)
- [ ] Environment variables configured
- [ ] Custom domain (optional)
- [ ] HTTPS everywhere

---

### S5-7: Performance & Monitoring
**Points**: 3  
**Type**: Infra

**TDD**:
- RED: API response time logged
- RED: Error rate tracked

**Acceptance Criteria**:
- [ ] Basic logging (structured JSON logs)
- [ ] API response time tracking
- [ ] Error alerting (Sentry or similar)
- [ ] LLM token usage tracking (cost monitoring)

---

### S5-8: Final E2E Suite
**Points**: 3  
**Type**: Test

**TDD**:
- Full user journey test covering all features

**Acceptance Criteria**:
- [ ] E2E: New user → onboarding → research → arrange → draw → save → reload → go deeper → export
- [ ] Runs in CI against staging environment
- [ ] < 60s total execution time

---

## Sprint 5 Definition of Done
- [ ] App deployed and accessible via URL
- [ ] Export working (PNG + PDF)
- [ ] Keyboard shortcuts for power users
- [ ] Onboarding for new users
- [ ] Graceful error handling everywhere
- [ ] Monitoring in place
- [ ] All tests green (unit + integration + E2E)
- [ ] **MVP ready for first users** 🚀