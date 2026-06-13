import os

# Configure a throwaway SQLite DB and dummy secrets BEFORE importing app modules
# (app.db / app.auth / app.routes.billing read these at import time).
os.environ.setdefault("DATABASE_URL", "sqlite+aiosqlite:///./test_canvas.db")
os.environ.setdefault("SESSION_SECRET", "test-secret")
os.environ.setdefault("STRIPE_WEBHOOK_SECRET", "whsec_test")
os.environ.setdefault("GOOGLE_CLIENT_ID", "test-client")
os.environ.setdefault("GOOGLE_CLIENT_SECRET", "test-secret")

import pytest
import pytest_asyncio
from httpx import ASGITransport, AsyncClient

from app.auth import create_session_token
from app.db import AsyncSessionLocal, Base, engine
from app.main import app
from app.models import User


@pytest_asyncio.fixture(autouse=True)
async def _reset_db():
    """Fresh schema for every test so user/quota state never leaks."""
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)
        await conn.run_sync(Base.metadata.create_all)
    yield
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)


async def create_user(**kwargs) -> User:
    """Insert a user and return it (defaults to a fresh free-tier account)."""
    defaults = dict(google_sub="sub-123", email="u@example.com", name="U")
    defaults.update(kwargs)
    async with AsyncSessionLocal() as db:
        user = User(**defaults)
        db.add(user)
        await db.commit()
        await db.refresh(user)
        return user


@pytest_asyncio.fixture
async def client():
    """Anonymous client (no session cookie)."""
    async with AsyncClient(
        transport=ASGITransport(app=app), base_url="http://test"
    ) as c:
        yield c


@pytest_asyncio.fixture
async def auth_client():
    """Client carrying a valid session cookie for a fresh free-tier user."""
    user = await create_user()
    token = create_session_token(user)
    async with AsyncClient(
        transport=ASGITransport(app=app),
        base_url="http://test",
        cookies={"session": token},
    ) as c:
        c.user = user  # attach for convenience
        yield c
