# Prompt Engineering Overhaul — Decision Record

## Date: 2026-05-23

## Problem
All agent prompts were generic ("You are a research assistant") with no product context, shallow output (2-3 sentences), fabricated citations, and no connection thinking between cards.

## Decision
Created centralized `backend/app/agents/prompts.py` with product-aware prompts that:

1. **Shared Identity** — Every agent knows it's building materials for a spatial learning canvas
2. **Orchestrator** — Now decomposes into typed research units (concept/fact/study/diagram/debate) with connection hints
3. **Researcher** — Produces deep cards (5-8 sentences) with key insights, related concepts, and "go deeper" hooks
4. **Fact Checker** — Honest about uncertainty, never fabricates citations, provides verification notes
5. **Canvas Builder** — Uses LLM to generate meaningful edge connections between cards (with fallback to related_concepts)

## Key Principles Applied
- Depth over breadth (from CONTEXT.md)
- Progressive disclosure via "go_deeper" field
- Connection-first thinking (spatial canvas needs edges)
- Intellectual honesty (no hallucinated citations)

## Files Changed
- `backend/app/agents/prompts.py` — NEW: centralized prompt registry
- `backend/app/agents/state.py` — Added `ResearchUnit` type, `research_units` field
- `backend/app/agents/orchestrator.py` — Typed decomposition
- `backend/app/agents/researcher.py` — Deep cards with connections
- `backend/app/agents/fact_checker.py` — Honest verification
- `backend/app/agents/canvas_builder.py` — LLM-powered connections