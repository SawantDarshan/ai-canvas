# ADR-002: Stream Research Results via SSE

## Status
Accepted

## Context
Research takes 5-15s total. Showing a loading spinner for 15s kills the craft feeling. Cards should "drop in" one by one as each agent completes its work, creating a sense of materials arriving on the table.

## Decision
Use Server-Sent Events (SSE) to stream cards to the frontend as each sub-query completes.

## Alternatives Considered
- **WebSocket** — Bidirectional, but overkill for one-way streaming. More complex connection state management.
- **Polling** — Simple but adds latency and wasted HTTP requests.
- **Long polling** — Better than polling but still suboptimal for progressive streaming.

## Consequences
- **Positive**: Cards appear progressively (1-2s apart) — feels alive and craft-like. Simple to implement in FastAPI (`StreamingResponse`). No connection state overhead. Works through most proxies/CDNs.
- **Negative**: No bidirectional communication. If we need real-time collaboration later, we'll need WebSocket alongside SSE.

## Trade-offs
Simplicity and one-way streaming are prioritized over bidirectional capability. When collaboration is added (future), WebSocket will be introduced for that specific use case.