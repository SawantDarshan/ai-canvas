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

The app requires users to sign in with Google and gives each account **5 free
research runs**. After that, an unlimited monthly subscription is required,
billed through Stripe.

### 1. Google OAuth (login)

1. Go to [Google Cloud Console → Credentials](https://console.cloud.google.com/apis/credentials).
2. Create an **OAuth client ID** of type *Web application*.
3. Add this **Authorized redirect URI**:
   `http://localhost:8000/api/auth/google/callback`
4. Copy the client id/secret into `.env` as `GOOGLE_CLIENT_ID` and
   `GOOGLE_CLIENT_SECRET`.
5. Set `SESSION_SECRET` to a long random string.

### 2. Stripe (subscriptions)

1. In the [Stripe dashboard](https://dashboard.stripe.com) create a **Product**
   with a recurring monthly **Price**, and copy the price id into `STRIPE_PRICE_ID`.
2. Copy your test secret key into `STRIPE_SECRET_KEY` (starts with `sk_test_`).
3. For local webhooks, run the Stripe CLI:
   ```bash
   stripe listen --forward-to localhost:8000/api/billing/webhook
   ```
   Copy the printed signing secret (`whsec_...`) into `STRIPE_WEBHOOK_SECRET`.
4. Test card: `4242 4242 4242 4242`, any future expiry / CVC.

### Notes

- Locally with no `DATABASE_URL`, the backend falls back to a SQLite file
  (`dev.db`) so you can develop without Postgres. With Docker, set
  `DATABASE_URL=postgresql://canvas:canvas@postgres:5432/research_canvas`
  (host is `postgres`, the compose service name).
- Set `COOKIE_SECURE=true` in production (HTTPS) so the session cookie is `Secure`.
- A user is only marked subscribed via the **verified Stripe webhook** — never
  from the browser redirect.
