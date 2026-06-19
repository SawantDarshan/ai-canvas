import os
import hmac
import hashlib
import json
from datetime import datetime, timezone

import razorpay
from fastapi import APIRouter, Depends, Request
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth import require_user
from app.db import AsyncSessionLocal, get_db
from app.models import User
from app.tiers import TIER_FREE, TIER_PLUS, TIER_PRO, price_id_for_tier, tier_for_price_id

router = APIRouter(prefix="/api/billing")

razorpay_client = razorpay.Client(
    auth=(os.environ.get("RAZORPAY_KEY_ID", ""), os.environ.get("RAZORPAY_KEY_SECRET", ""))
)
RAZORPAY_WEBHOOK_SECRET = os.environ.get("RAZORPAY_WEBHOOK_SECRET", "")
FRONTEND_URL = os.environ.get("FRONTEND_URL", "http://localhost:5173")


class CheckoutRequest(BaseModel):
    tier: str = TIER_PRO


async def _ensure_customer(user: User, db: AsyncSession) -> str:
    """Return the user's Razorpay customer id, creating one if needed."""
    if user.razorpay_customer_id:
        return user.razorpay_customer_id
    customer = razorpay_client.customer.create({
        "email": user.email,
        "name": user.name or "",
        "notes": {"user_id": str(user.id)},
    })
    user.razorpay_customer_id = customer["id"]
    await db.commit()
    return customer["id"]


@router.post("/checkout")
async def create_checkout(
    body: CheckoutRequest = CheckoutRequest(),
    user: User = Depends(require_user),
    db: AsyncSession = Depends(get_db),
):
    """Create a Razorpay Subscription for the requested paid tier."""
    tier = body.tier if body.tier in (TIER_PLUS, TIER_PRO) else TIER_PRO
    plan_id = price_id_for_tier(tier)
    if not os.environ.get("RAZORPAY_KEY_ID") or not plan_id:
        return JSONResponse(
            status_code=503,
            content={"detail": "Billing is not configured."},
        )

    customer_id = await _ensure_customer(user, db)
    subscription = razorpay_client.subscription.create({
        "plan_id": plan_id,
        "customer_id": customer_id,
        "total_count": 12,
        "customer_notify": 1,
        "notes": {"tier": tier, "user_id": str(user.id)},
    })
    return {"subscription_id": subscription["id"], "key_id": os.environ.get("RAZORPAY_KEY_ID")}


class VerifyRequest(BaseModel):
    razorpay_payment_id: str
    razorpay_subscription_id: str
    razorpay_signature: str


@router.post("/verify")
async def verify_payment(
    body: VerifyRequest,
    user: User = Depends(require_user),
    db: AsyncSession = Depends(get_db),
):
    """Verify Razorpay payment signature and update user tier."""
    if not user.razorpay_customer_id:
        return JSONResponse(status_code=400, content={"detail": "No billing account."})

    expected_signature = hmac.new(
        os.environ.get("RAZORPAY_KEY_SECRET", "").encode(),
        f"{body.razorpay_subscription_id}|{body.razorpay_payment_id}".encode(),
        hashlib.sha256
    ).hexdigest()

    if not hmac.compare_digest(expected_signature, body.razorpay_signature):
        return JSONResponse(status_code=400, content={"detail": "Invalid signature."})

    try:
        subscription = razorpay_client.subscription.fetch(body.razorpay_subscription_id)
        tier = (subscription.get("notes") or {}).get("tier", TIER_PRO)
        await _set_tier_by_customer(user.razorpay_customer_id, tier)
    except Exception:
        return JSONResponse(status_code=500, content={"detail": "Failed to verify subscription."})

    return {"verified": True}


@router.post("/portal")
async def create_portal(
    user: User = Depends(require_user),
    db: AsyncSession = Depends(get_db),
):
    """Return a Razorpay customer portal URL so the user can manage/cancel."""
    if not user.razorpay_customer_id:
        return JSONResponse(
            status_code=400, content={"detail": "No billing account yet."}
        )
    portal_url = f"https://dashboard.razorpay.com/app/customers/{user.razorpay_customer_id}"
    return {"url": portal_url}


async def _set_tier_by_customer(customer_id: str, tier: str) -> None:
    """Set a user's plan tier from a verified Razorpay event.

    Keeps is_subscribed in sync (mirrors tier != free) and starts a fresh
    monthly quota window when moving onto a paid tier.
    """
    async with AsyncSessionLocal() as db:
        result = await db.execute(
            select(User).where(User.razorpay_customer_id == customer_id)
        )
        user = result.scalar_one_or_none()
        if user is None:
            return
        moving_to_paid = tier != TIER_FREE and user.tier != tier
        user.tier = tier
        user.is_subscribed = tier != TIER_FREE
        if moving_to_paid:
            user.query_count = 0
            user.quota_period_start = datetime.now(timezone.utc)
        await db.commit()


def _tier_from_subscription(obj: dict) -> str:
    """Resolve the tier for a subscription event: prefer notes, fall back
    to looking up the plan id."""
    meta_tier = (obj.get("notes") or {}).get("tier")
    if meta_tier in (TIER_PLUS, TIER_PRO):
        return meta_tier
    try:
        plan_id = obj["plan_id"]
    except (KeyError, IndexError, TypeError):
        plan_id = None
    return tier_for_price_id(plan_id or "") or TIER_PRO


@router.post("/webhook")
async def razorpay_webhook(request: Request):
    """Handle Razorpay events. The signature check is the only trustworthy
    'they paid' signal — never flip a subscription from the frontend redirect."""
    payload = await request.body()
    signature = request.headers.get("x-razorpay-signature", "")

    if not RAZORPAY_WEBHOOK_SECRET:
        return JSONResponse(status_code=503, content={"detail": "Webhook not configured."})

    expected_signature = hmac.new(
        RAZORPAY_WEBHOOK_SECRET.encode(),
        payload,
        hashlib.sha256
    ).hexdigest()

    if not hmac.compare_digest(expected_signature, signature):
        return JSONResponse(status_code=400, content={"detail": "Invalid signature."})

    event = json.loads(payload)
    etype = event.get("event")
    obj = event.get("payload", {}).get("subscription", {}).get("entity", {})

    if etype == "subscription.charged":
        customer_id = obj.get("customer_id")
        tier = (obj.get("notes") or {}).get("tier", TIER_PRO)
        if customer_id:
            await _set_tier_by_customer(customer_id, tier)
    elif etype == "subscription.cancelled":
        customer_id = obj.get("customer_id")
        if customer_id:
            await _set_tier_by_customer(customer_id, TIER_FREE)
    elif etype == "subscription.paused":
        customer_id = obj.get("customer_id")
        if customer_id:
            await _set_tier_by_customer(customer_id, TIER_FREE)

    return {"received": True}