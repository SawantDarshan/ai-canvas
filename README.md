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
```

## Setup auth & payments

The app requires users to sign in with Google. Each account starts on the
**Free** plan (5 lifetime research runs). Two paid tiers — **Plus** (monthly
run allowance) and **Pro** (unlimited) — are billed through Razorpay. See the
in-app `/pricing` page for the full comparison.

### 1. Google OAuth (login)

1. Go to [Google Cloud Console → Credentials](https://console.cloud.google.com/apis/credentials).
2. Create an **OAuth client ID** of type *Web application*.
3. Add this **Authorized redirect URI**:
   `http://localhost:8000/api/auth/google/callback`
4. Copy the client id/secret into `.env` as `GOOGLE_CLIENT_ID` and
   `GOOGLE_CLIENT_SECRET`.
5. Set `SESSION_SECRET` to a long random string.

### 2. Razorpay (subscriptions)

1. In the [Razorpay dashboard](https://dashboard.razorpay.com) create **one Plan
   per paid tier** (recurring monthly). Copy the plan ids
   into `RAZORPAY_PLAN_ID_PLUS` and `RAZORPAY_PLAN_ID_PRO`. (Tier run limits live
   in `backend/app/tiers.py`.)
2. Copy your test key id into `RAZORPAY_KEY_ID` (starts with `rzp_test_`)
   and key secret into `RAZORPAY_KEY_SECRET`.
3. For local webhooks, configure your webhook endpoint in Razorpay dashboard:
   `http://localhost:8000/api/billing/webhook`
   Copy the webhook secret into `RAZORPAY_WEBHOOK_SECRET`.
4. Test card: `4111 1111 1111 1111`, any future expiry / CVC.

### Notes

- Locally with no `DATABASE_URL`, the backend falls back to a SQLite file
  (`dev.db`) so you can develop without Postgres. With Docker, set
  `DATABASE_URL=postgresql://canvas:canvas@postgres:5432/research_canvas`
  (host is `postgres`, the compose service name).
- Set `COOKIE_SECURE=true` in production (HTTPS) so the session cookie is `Secure`.
- A user's tier is only set via the **verified Razorpay webhook** — never from the