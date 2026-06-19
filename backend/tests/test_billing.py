import json
import hmac
import hashlib

import pytest

from app.db import AsyncSessionLocal
from app.models import User
from sqlalchemy import select
from tests.conftest import create_user


async def _get_user(user_id: int) -> User:
    async with AsyncSessionLocal() as db:
        result = await db.execute(select(User).where(User.id == user_id))
        return result.scalar_one()


@pytest.mark.asyncio
async def test_webhook_marks_user_subscribed(client, monkeypatch):
    user = await create_user(razorpay_customer_id="cust_abc", is_subscribed=False)

    event = {
        "event": "subscription.charged",
        "payload": {
            "subscription": {
                "entity": {
                    "customer_id": "cust_abc",
                    "notes": {"tier": "pro"},
                }
            }
        }
    }
    payload = json.dumps(event).encode()
    secret = "test_secret"
    signature = hmac.new(secret.encode(), payload, hashlib.sha256).hexdigest()
    monkeypatch.setenv("RAZORPAY_WEBHOOK_SECRET", secret)

    response = await client.post(
        "/api/billing/webhook",
        content=payload,
        headers={"x-razorpay-signature": signature},
    )
    assert response.status_code == 200
    refreshed = await _get_user(user.id)
    assert refreshed.is_subscribed is True


@pytest.mark.asyncio
async def test_webhook_cancellation_unsubscribes(client, monkeypatch):
    user = await create_user(razorpay_customer_id="cust_xyz", is_subscribed=True)

    event = {
        "event": "subscription.cancelled",
        "payload": {
            "subscription": {
                "entity": {
                    "customer_id": "cust_xyz",
                }
            }
        }
    }
    payload = json.dumps(event).encode()
    secret = "test_secret"
    signature = hmac.new(secret.encode(), payload, hashlib.sha256).hexdigest()
    monkeypatch.setenv("RAZORPAY_WEBHOOK_SECRET", secret)

    response = await client.post(
        "/api/billing/webhook",
        content=payload,
        headers={"x-razorpay-signature": signature},
    )
    assert response.status_code == 200
    refreshed = await _get_user(user.id)
    assert refreshed.is_subscribed is False


@pytest.mark.asyncio
async def test_webhook_bad_signature_rejected(client, monkeypatch):
    monkeypatch.setenv("RAZORPAY_WEBHOOK_SECRET", "test_secret")
    response = await client.post(
        "/api/billing/webhook",
        content=b"{}",
        headers={"x-razorpay-signature": "bad"},
    )
    assert response.status_code == 400


@pytest.mark.asyncio
async def test_checkout_requires_auth(client):
    response = await client.post("/api/billing/checkout")
    assert response.status_code == 401