# ADR-004: PostgreSQL + JSONB for Board Storage

## Status
Accepted

## Context
Board state is a complex nested structure (nodes, positions, connections, drawings, annotations). Needs atomic save/load. Also need relational queries for metadata (list boards, search by title, filter by date).

## Decision
PostgreSQL with JSONB column for board state, plus relational columns for metadata.

## Alternatives Considered
- **MongoDB** — Natural fit for JSON documents, but adds another technology. PostgreSQL JSONB is sufficient for our document needs.
- **File storage (S3 + JSON files)** — Simple, but no querying/listing without a separate metadata store.
- **SQLite** — Good for single-user, but limits future multi-user scaling.

## Consequences
- **Positive**: Single database for everything. Relational queries for metadata. Flexible JSONB for board state. Atomic save/load. Mature tooling and hosting options.
- **Negative**: Large boards (1000+ nodes) may hit JSONB performance limits. No partial updates to JSONB (full column rewrite on save).

## Trade-offs
Simplicity of one database is prioritized over optimal document storage performance. For MVP scale (boards with <500 nodes), JSONB performance is more than adequate.