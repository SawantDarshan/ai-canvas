import json

import pytest
import stripe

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
    user = await create_user(stripe_customer_id="cus_abc", is_subscribed=False)

    event = {
        "type": "checkout.session.completed",
        "data": {"object": {"customer": "cus_abc"}},
    }
    monkeypatch.setattr(
        stripe.Webhook, "construct_event", lambda payload, sig, secret: event
    )

    response = await client.post(
        "/api/billing/webhook",
        content=json.dumps(event),
        headers={"stripe-signature": "test"},
    )
    assert response.status_code == 200
    refreshed = await _get_user(user.id)
    assert refreshed.is_subscribed is True


@pytest.mark.asyncio
async def test_webhook_cancellation_unsubscribes(client, monkeypatch):
    user = await create_user(stripe_customer_id="cus_xyz", is_subscribed=True)

    event = {
        "type": "customer.subscription.deleted",
        "data": {"object": {"customer": "cus_xyz"}},
    }
    monkeypatch.setattr(
        stripe.Webhook, "construct_event", lambda payload, sig, secret: event
    )

    response = await client.post(
        "/api/billing/webhook",
        content=json.dumps(event),
        headers={"stripe-signature": "test"},
    )
    assert response.status_code == 200
    refreshed = await _get_user(user.id)
    assert refreshed.is_subscribed is False


@pytest.mark.asyncio
async def test_webhook_bad_signature_rejected(client, monkeypatch):
    def _raise(payload, sig, secret):
        raise stripe.error.SignatureVerificationError("bad", sig)

    monkeypatch.setattr(stripe.Webhook, "construct_event", _raise)
    response = await client.post(
        "/api/billing/webhook",
        content=b"{}",
        headers={"stripe-signature": "bad"},
    )
    assert response.status_code == 400


@pytest.mark.asyncio
async def test_checkout_requires_auth(client):
    response = await client.post("/api/billing/checkout")
    assert response.status_code == 401
