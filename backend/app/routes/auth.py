import os

from fastapi import APIRouter, Depends, Request
from fastapi.responses import JSONResponse, RedirectResponse
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth import (
    FREE_QUERY_LIMIT,
    SESSION_COOKIE,
    SESSION_TTL_DAYS,
    create_session_token,
    get_current_user,
    oauth,
)
from app.db import get_db
from app.models import User

router = APIRouter(prefix="/api/auth")

FRONTEND_URL = os.environ.get("FRONTEND_URL", "http://localhost:5173")
COOKIE_SECURE = os.environ.get("COOKIE_SECURE", "false").lower() == "true"


def _set_session_cookie(response, token: str) -> None:
    response.set_cookie(
        key=SESSION_COOKIE,
        value=token,
        max_age=SESSION_TTL_DAYS * 24 * 3600,
        httponly=True,
        samesite="lax",
        secure=COOKIE_SECURE,
        path="/",
    )


@router.get("/google/login")
async def google_login(request: Request):
    """Kick off the Google OAuth flow."""
    redirect_uri = str(request.url_for("google_callback"))
    return await oauth.google.authorize_redirect(request, redirect_uri)


@router.get("/google/callback", name="google_callback")
async def google_callback(request: Request, db: AsyncSession = Depends(get_db)):
    """Handle Google's redirect: upsert the user and set the session cookie."""
    token = await oauth.google.authorize_access_token(request)
    info = token.get("userinfo") or {}
    sub = info.get("sub")
    if not sub:
        return RedirectResponse(url=f"{FRONTEND_URL}/?auth=error")

    result = await db.execute(select(User).where(User.google_sub == sub))
    user = result.scalar_one_or_none()
    if user is None:
        user = User(
            google_sub=sub,
            email=info.get("email", ""),
            name=info.get("name"),
            picture=info.get("picture"),
        )
        db.add(user)
    else:
        # Refresh profile fields in case they changed.
        user.email = info.get("email", user.email)
        user.name = info.get("name", user.name)
        user.picture = info.get("picture", user.picture)
    await db.commit()
    await db.refresh(user)

    session_token = create_session_token(user)
    response = RedirectResponse(url=f"{FRONTEND_URL}/canvas")
    _set_session_cookie(response, session_token)
    return response


@router.get("/me")
async def me(user: User | None = Depends(get_current_user)):
    """Return the current user's profile and usage, or 401 if anonymous."""
    if user is None:
        return JSONResponse(status_code=401, content={"detail": "Not authenticated"})
    return {
        "user": {
            "id": user.id,
            "email": user.email,
            "name": user.name,
            "picture": user.picture,
        },
        "query_count": user.query_count,
        "free_limit": FREE_QUERY_LIMIT,
        "is_subscribed": user.is_subscribed,
    }


@router.post("/logout")
async def logout():
    response = JSONResponse(content={"ok": True})
    response.delete_cookie(SESSION_COOKIE, path="/")
    return response
