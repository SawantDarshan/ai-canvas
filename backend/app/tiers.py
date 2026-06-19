import os

# Plan tiers. `limit = None` means unlimited. `period` is how the counter
# resets: "lifetime" never resets, "monthly" resets every 30 days.
TIER_FREE = "free"
TIER_PLUS = "plus"
TIER_PRO = "pro"

TIER_LIMITS = {
    TIER_FREE: {"label": "Free", "limit": 5, "period": "lifetime"},
    TIER_PLUS: {"label": "Plus", "limit": 100, "period": "monthly"},
    TIER_PRO: {"label": "Pro", "limit": None, "period": "monthly"},
}

# Map a tier to its Razorpay Plan id (set in the dashboard / env).
TIER_PRICE_ENV = {
    TIER_PLUS: "RAZORPAY_PLAN_ID_PLUS",
    TIER_PRO: "RAZORPAY_PLAN_ID_PRO",
}


def price_id_for_tier(tier: str) -> str:
    """Return the configured Razorpay Plan id for a paid tier, or '' if unset."""
    env_key = TIER_PRICE_ENV.get(tier)
    return os.environ.get(env_key, "") if env_key else ""


def tier_for_price_id(plan_id: str) -> str | None:
    """Reverse lookup: which paid tier does this Razorpay Plan id belong to?"""
    for tier, env_key in TIER_PRICE_ENV.items():
        if plan_id and os.environ.get(env_key, "") == plan_id:
            return tier
    return None


def limit_for_tier(tier: str) -> int | None:
    """Run limit for a tier (None = unlimited). Unknown tiers fall back to free."""
    return TIER_LIMITS.get(tier, TIER_LIMITS[TIER_FREE])["limit"]