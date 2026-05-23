# ADR-005: Redis for Research Caching

## Status
Accepted

## Context
Same subtopics get researched repeatedly (e.g., "photosynthesis" appears in "plant biology" and as a standalone query). LLM + search API calls are expensive ($) and slow. Caching avoids redundant work.

## Decision
Cache research results in Redis with topic-hash as key, 24-hour TTL.

## Alternatives Considered
- **In-memory cache (Python dict)** — Lost on restart. No sharing across instances.
- **PostgreSQL as cache** — Works but slower for high-frequency reads. Mixing concerns.
- **No cache** — Simpler but wastes money and time on repeated queries.

## Consequences
- **Positive**: Repeated topics return instantly. Reduces API costs significantly. Simple key-value lookup.
- **Negative**: Stale results possible (24h TTL). Additional infrastructure (Redis instance). Cache invalidation if source data changes.

## Trade-offs
24h staleness is acceptable for scientific/educational content which doesn't change frequently. Cost savings and speed improvement justify the added infrastructure.