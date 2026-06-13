from fastapi import HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth import FREE_QUERY_LIMIT
from app.models import User


async def check_and_consume_quota(user: User, db: AsyncSession) -> None:
    """Allow a research run if the user is subscribed or under the free limit.

    Subscribed users are never charged a quota. Free users get FREE_QUERY_LIMIT
    lifetime runs; the count is incremented (consumed) when a run is permitted.
    Over-limit free users get a 402 the frontend detects to show the upgrade flow.
    """
    if user.is_subscribed:
        return

    if user.query_count >= FREE_QUERY_LIMIT:
        raise HTTPException(
            status_code=402,
            detail={
                "error": "free_limit_reached",
                "message": "You've used all your free research runs. Upgrade for unlimited access.",
                "query_count": user.query_count,
                "free_limit": FREE_QUERY_LIMIT,
            },
        )

    user.query_count += 1
    await db.commit()
