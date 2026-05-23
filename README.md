# Research Canvas

AI-powered deep research canvas — type a topic, get visual research cards on an infinite craft-like canvas.

## Quick Start

### Prerequisites
- Node.js 18+
- Python 3.11+
- npm

### Install

```bash
# Install root + frontend dependencies
npm install
cd frontend && npm install

# Install backend dependencies
cd ../backend
pip install -e ".[dev]"
```

### Run

```bash
# From root — starts both frontend and backend
npm run dev
```

- Frontend: http://localhost:5173
- Backend: http://localhost:8000
- API docs: http://localhost:8000/docs

### Test

```bash
# All tests
npm test

# Frontend only
npm run test:frontend

# Backend only
npm run test:backend
```

## Project Structure

```
├── frontend/          # React + tldraw canvas
│   └── src/
│       ├── shapes/    # Custom tldraw card shapes
│       └── ...
├── backend/           # FastAPI + LangGraph agents
│   ├── app/
│   │   ├── agents/    # LangGraph multi-agent system
│   │   └── routes/    # API endpoints
│   └── tests/
├── docs/              # Architecture, ADRs, sprint plans
└── package.json       # Root scripts
```

## Architecture

See [docs/architecture/overview.md](docs/architecture/overview.md) for full system diagram.

## Environment Variables

Copy `.env.example` to `.env` and fill in your API keys:

```bash
cp .env.example .env