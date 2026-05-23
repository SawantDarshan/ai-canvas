# Canvas Character Agent — Brainstorm & Plan

## Concept

A persistent, animated AI character that lives on top of the canvas as an always-present companion. Think **Cortana meets Clippy meets J.A.R.V.I.S.** — but actually useful and futuristic. It observes what's on the canvas, understands context, and can act or answer on command.

---

## Core Features (Phase 1)

| # | Feature | Description |
|---|---------|-------------|
| 1 | **Persistent Overlay Character** | A small animated avatar (holographic/glowing aesthetic) pinned to a corner of the canvas, always visible but non-intrusive. Can be minimized/expanded. |
| 2 | **Canvas Awareness** | Agent continuously reads the current canvas state — nodes, connections, content, layout — and maintains a mental model of what the user is working on. |
| 3 | **Voice/Text Chat** | User can talk (text or voice) to the character. It responds with text bubbles, voice, or by performing actions on the canvas. |
| 4 | **Proactive Suggestions** | Based on canvas context, it can surface: "I notice you have X and Y — want me to find connections?" or "This fact seems outdated, want me to verify?" |
| 5 | **Direct Canvas Manipulation** | User says "add a node about quantum entanglement" or "connect these two cards" → agent executes it directly on the canvas. |
| 6 | **Q&A Mode** | Ask questions about canvas content: "Summarize what I have so far", "What's missing from this topic?", "Explain this card in simpler terms". |
| 7 | **Personality & Memory** | The character has a consistent personality (customizable tone: formal researcher, friendly tutor, playful companion). Remembers past interactions within a session. |
| 8 | **Futuristic UI** | Holographic glow, particle effects on activation, smooth entrance/exit animations, typing indicators with sci-fi aesthetics. Matches nexus theme. |

---

## Advanced Features (Phase 2)

| # | Feature | Description |
|---|---------|-------------|
| 9 | **Mode Switching** | "Research mode" (goes deep on a topic), "Organize mode" (helps arrange canvas), "Quiz mode" (tests user on canvas content) |
| 10 | **Ambient Awareness Indicators** | Subtle visual cues showing the agent is "watching" — e.g., eyes tracking cursor, slight glow when canvas changes |
| 11 | **Action History & Undo** | Agent tracks its own actions, user can say "undo that" or "what did you just do?" |
| 12 | **Multi-modal Output** | Agent can drop images, diagrams, code snippets, or mini-visualizations directly onto canvas |
| 13 | **Focus/Do Not Disturb** | User can silence the agent, and it visually "sleeps" until called |

---

## Technical Architecture

```
┌─────────────────────────────────────┐
│         Frontend (React)            │
│  ┌───────────────────────────────┐  │
│  │ Canvas Layer (existing)       │  │
│  └───────────────────────────────┘  │
│  ┌───────────────────────────────┐  │
│  │ Character Overlay Component   │  │
│  │  - Avatar + animations        │  │
│  │  - Chat bubble UI             │  │
│  │  - Canvas state observer      │  │
│  └───────────────────────────────┘  │
└─────────────────────────────────────┘
          │ WebSocket / SSE
          ▼
┌─────────────────────────────────────┐
│         Backend                      │
│  ┌───────────────────────────────┐  │
│  │ Character Agent               │  │
│  │  - Canvas state interpreter   │  │
│  │  - Conversation memory        │  │
│  │  - Action planner             │  │
│  │  - Hooks into existing agents │  │
│  └───────────────────────────────┘  │
└─────────────────────────────────────┘
```

---

## What Makes It Feel Futuristic?

- **Glassmorphism + holographic glow** on the character panel
- **Streaming responses** with character-by-character reveal
- **Particle effects** when agent performs canvas actions
- **Spatial audio cues** (subtle blips/chimes)
- **Smooth spring animations** (framer-motion)
- **The agent "sees" what you see** — not a separate chatbox, it's *part of* the canvas world

---

## Implementation Steps

### Phase 1 — MVP
1. Create `CharacterOverlay` React component (avatar + chat bubble)
2. Add canvas state observer hook that serializes current nodes/edges
3. Backend: new `character_agent.py` that receives canvas state + user message → returns response/actions
4. WebSocket endpoint for real-time chat
5. Basic animations (idle, thinking, speaking states)
6. Wire up to existing orchestrator for research/fact-check actions

### Phase 2 — Polish
7. Voice input (Web Speech API)
8. Proactive suggestion engine (periodically analyzes canvas)
9. Mode switching UI
10. Particle/glow effects
11. Session memory persistence
12. Customizable personality settings

---

## Multi-Language / Regional Dialect Support

**Principle:** The agent mirrors the user's language automatically — no manual picker needed.

| Aspect | Approach |
|--------|----------|
| **Detection** | LLM detects language from user message (zero config) |
| **Agent responses** | System prompt instructs: "Always respond in the same language the user used" |
| **Canvas cards** | Research output generated in user's detected language |
| **UI chrome** | i18n framework (react-i18next) for static labels — auto-switch based on detected lang |
| **Voice input** | Web Speech API supports regional dialects (e.g., `hi-IN`, `mr-IN`, `ta-IN`) |
| **Fallback** | If unsure, ask user: "Which language would you prefer?" |

**Example flow:**
1. User types in Marathi: "मला क्वांटम फिजिक्स बद्दल सांग"
2. Agent detects Marathi → responds in Marathi
3. Research cards drop onto canvas with Marathi content
4. All proactive suggestions also appear in Marathi

---

## Open Questions

- What avatar style? (Abstract orb, humanoid hologram, mascot character?)
- Should it have a name? (Nexus, Aria, Sage, etc.)
- Voice output via TTS or text-only for MVP?
- How often should it proactively suggest? (Debounce on canvas changes?)