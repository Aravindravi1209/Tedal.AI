from __future__ import annotations

from fastapi import Request

from app.services.ai_service import SocraticAIService
from app.services.learning_service import ChatRateLimiter
from app.services.repository import TedalRepository


def get_repo(request: Request) -> TedalRepository:
    return request.app.state.repo  # type: ignore[no-any-return]


def get_ai_service(request: Request) -> SocraticAIService:
    return request.app.state.ai_service  # type: ignore[no-any-return]


def get_rate_limiter(request: Request) -> ChatRateLimiter:
    return request.app.state.rate_limiter  # type: ignore[no-any-return]
