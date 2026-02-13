from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException

from app.api.deps import get_ai_service, get_rate_limiter, get_repo
from app.models.schemas import ChatHistoryResponse, ChatMessage, ChatRequest, ChatResponse
from app.services.ai_service import SocraticAIService
from app.services.learning_service import ChatRateLimiter, compute_inquiry_metrics
from app.services.repository import TedalRepository

router = APIRouter(prefix="/api/chat", tags=["chat"])


@router.post("", response_model=ChatResponse)
async def socratic_chat(
    payload: ChatRequest,
    repo: TedalRepository = Depends(get_repo),
    ai_service: SocraticAIService = Depends(get_ai_service),
    limiter: ChatRateLimiter = Depends(get_rate_limiter),
) -> ChatResponse:
    student = await repo.get_user(payload.student_id)
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    if not limiter.check(payload.student_id):
        raise HTTPException(status_code=429, detail="Chat rate limit exceeded. Please wait a minute.")

    session_id = await repo.create_or_get_session(payload.student_id, payload.session_id)
    student["active_session_id"] = session_id
    await repo.append_chat(session_id, "student", payload.message, payload.language)

    history = await repo.get_chat_history(session_id)
    mentor_reply, provider_used = await ai_service.generate_socratic_reply(payload.message, payload.language, history)
    await repo.append_chat(session_id, "mentor", mentor_reply, payload.language)

    student_history = [m["content"] for m in history if m.get("role") == "student"] + [payload.message]
    metrics = compute_inquiry_metrics(student_history)
    inquiry_rate = metrics["inquiry_rate"]
    await repo.save_inquiry_rate(payload.student_id, inquiry_rate)
    mastery_score, should_end_chat, outcome_en, outcome_hi = ai_service.evaluate_mastery(
        payload.message, history, inquiry_rate
    )

    return ChatResponse(
        session_id=session_id,
        mentor_reply=mentor_reply,
        inquiry_rate=inquiry_rate,
        student_question_count=int(metrics["student_question_count"]),
        response_depth=metrics["response_depth"],
        provider_used=provider_used,
        mastery_score=mastery_score,
        should_end_chat=should_end_chat,
        learning_outcome_en=outcome_en,
        learning_outcome_hi=outcome_hi,
    )


@router.get("/history/{session_id}", response_model=ChatHistoryResponse)
async def chat_history(session_id: str, repo: TedalRepository = Depends(get_repo)) -> ChatHistoryResponse:
    history = await repo.get_chat_history(session_id)
    messages = [ChatMessage(**item) for item in history]
    return ChatHistoryResponse(session_id=session_id, messages=messages)
