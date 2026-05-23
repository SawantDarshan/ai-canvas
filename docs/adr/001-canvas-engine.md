# ADR-001: Use tldraw as Canvas Engine

## Status
Accepted

## Context
We need an infinite canvas with built-in freehand drawing, custom shapes (card nodes with images/text), and a tactile "craft" feel. This is the core UI of the product.

## Decision
Use tldraw v2 as the canvas engine.

## Alternatives Considered
- **React Flow** — Excellent for node graphs, but has no freehand drawing. Would need a separate drawing layer bolted on.
- **Excalidraw** — Good drawing tool, but custom node types (cards with images, expandable content, multiple visual styles) are harder to implement.
- **Custom Canvas (HTML5 Canvas API)** — Maximum control, but massive engineering effort for a solo developer. Would take months just to match what tldraw provides.
- **Konva/Fabric.js** — Low-level canvas libraries. Too much to rebuild (selection, zoom, pan, drawing, undo).

## Consequences
- **Positive**: Drawing + custom shapes + infinite canvas out of the box. Feels tactile by default. Open source (Apache 2.0). Active development.
- **Negative**: Locked into tldraw's data model for shapes. Custom card nodes require extending tldraw's shape system (learning curve). Breaking changes possible with updates.

## Trade-offs
We trade full control for speed of development and built-in craft feel. The risk of tldraw API changes is mitigated by pinning versions and abstracting our canvas interface.