import os

from dotenv import load_dotenv
load_dotenv()

from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from starlette.middleware.sessions import SessionMiddleware

from app.auth import SESSION_SECRET
from app.db import init_db
from app.routes.auth import router as auth_router
from app.routes.billing import router as billing_router
from app.routes.image import router as image_router
from app.routes.research import router as research_router

FRONTEND_URL = os.environ.get("FRONTEND_URL", "http://localhost:5173")


@asynccontextmanager
async def lifespan(app: FastAPI):
    await init_db()
    yield


app = FastAPI(title="Research Canvas", version="0.1.0", lifespan=lifespan)

# SessionMiddleware backs Authlib's OAuth state/nonce during the Google flow.
app.add_middleware(SessionMiddleware, secret_key=SESSION_SECRET)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[FRONTEND_URL],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(billing_router)
app.include_router(research_router)
app.include_router(image_router)


@app.get("/api/health")
async def health():
    return {"status": "ok"}
