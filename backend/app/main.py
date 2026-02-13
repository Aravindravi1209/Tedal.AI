from __future__ import annotations

from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import get_settings
from app.core.database import Database
from app.routers import assessment, chat, game, progress, stages, users
from app.services.ai_service import SocraticAIService
from app.services.learning_service import ChatRateLimiter
from app.services.repository import TedalRepository

settings = get_settings()
database = Database(settings)


@asynccontextmanager
async def lifespan(app: FastAPI):
    await database.connect()
    app.state.repo = TedalRepository(database.db)
    app.state.ai_service = SocraticAIService(
        provider=settings.ai_provider,
        openai_api_key=settings.openai_api_key,
        model=settings.openai_model,
        ollama_base_url=settings.ollama_base_url,
        ollama_api_key=settings.ollama_api_key,
        ollama_model=settings.ollama_model,
    )
    app.state.rate_limiter = ChatRateLimiter(settings.chat_rate_limit_per_minute)
    yield
    await database.close()


app = FastAPI(title=settings.app_name, version=settings.app_version, lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.parsed_cors_origins(),
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(users.router)
app.include_router(stages.router)
app.include_router(progress.router)
app.include_router(assessment.router)
app.include_router(chat.router)
app.include_router(game.router)


@app.get("/health")
async def health() -> dict:
    return {"ok": True, "service": settings.app_name, "provider": settings.ai_provider}
