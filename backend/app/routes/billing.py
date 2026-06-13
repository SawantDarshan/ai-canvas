import os

import stripe
from fastapi import APIRouter, Depends, Request
from fastapi.responses import JSONResponse
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth import require_user
from app.db import AsyncSessionLocal, get_db
from app.models import User

router = APIRouter(prefix="/api/billing")

stripe.api_key = os.environ.get("STRIPE_SECRET_KEY", "")
STRIPE_PRICE_ID = os.environ.get("STRIPE_PRICE_ID", "")
STRIPE_WEBHOOK_SECRET = os.environ.get("STRIPE_WEBHOOK_SECRET", "")
FRONTEND_URL = os.environ.get("FRONTEND_URL", "http://localhost:5173")


async def _ensure_customer(user: User, db: AsyncSession) -> str:
    """Return the user's Stripe customer id, creating one if needed."""
    if user.stripe_customer_id:
        return user.stripe_customer_id
    customer = stripe.Customer.create(
        email=user.email,
        name=user.name or None,
        metadata={"user_id": str(user.id)},
    )
    user.stripe_customer_id = customer.id
    await db.commit()
    return customer.id


@router.post("/checkout")
async def create_checkout(
    user: User = Depends(require_user),
    db: AsyncSession = Depends(get_db),
):
    """Create a Stripe Checkout Session for the unlimited monthly plan."""
    if not stripe.api_key or not STRIPE_PRICE_ID:
        return JSONResponse(
            status_code=503,
            content={"detail": "Billing is not configured."},
        )

    customer_id = await _ensure_customer(user, db)
    session = stripe.checkout.Session.create(
        mode="subscription",
        customer=customer_id,
        client_reference_id=str(user.id),
        line_items=[{"price": STRIPE_PRICE_ID, "quantity": 1}],
        success_url=f"{FRONTEND_URL}/canvas?upgraded=1",
        cancel_url=f"{FRONTEND_URL}/canvas?upgrade=cancelled",
    )
    return {"url": session.url}


@router.post("/portal")
async def create_portal(
    user: User = Depends(require_user),
    db: AsyncSession = Depends(get_db),
):
    """Return a Stripe billing-portal URL so the user can manage/cancel."""
    if not user.stripe_customer_id:
        return JSONResponse(
            status_code=400, content={"detail": "No billing account yet."}
        )
    portal = stripe.billing_portal.Session.create(
        customer=user.stripe_customer_id,
        return_url=f"{FRONTEND_URL}/canvas",
    )
    return {"url": portal.url}


async def _set_subscribed_by_customer(customer_id: str, subscribed: bool) -> None:
    async with AsyncSessionLocal() as db:
        result = await db.execute(
            select(User).where(User.stripe_customer_id == customer_id)
        )
        user = result.scalar_one_or_none()
        if user is not None:
            user.is_subscribed = subscribed
            await db.commit()


@router.post("/webhook")
async def stripe_webhook(request: Request):
    """Handle Stripe events. The signature check is the only trustworthy
    'they paid' signal — never flip a subscription from the frontend redirect."""
    payload = await request.body()
    sig = request.headers.get("stripe-signature", "")

    if not STRIPE_WEBHOOK_SECRET:
        return JSONResponse(status_code=503, content={"detail": "Webhook not configured."})

    try:
        event = stripe.Webhook.construct_event(payload, sig, STRIPE_WEBHOOK_SECRET)
    except (ValueError, stripe.error.SignatureVerificationError):
        return JSONResponse(status_code=400, content={"detail": "Invalid signature."})

    etype = event["type"]
    obj = event["data"]["object"]

    if etype == "checkout.session.completed":
        customer_id = obj.get("customer")
        if customer_id:
            await _set_subscribed_by_customer(customer_id, True)
    elif etype == "customer.subscription.updated":
        customer_id = obj.get("customer")
        active = obj.get("status") in ("active", "trialing")
        if customer_id:
            await _set_subscribed_by_customer(customer_id, active)
    elif etype == "customer.subscription.deleted":
        customer_id = obj.get("customer")
        if customer_id:
            await _set_subscribed_by_customer(customer_id, False)

    return {"received": True}
