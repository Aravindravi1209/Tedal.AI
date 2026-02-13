from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, Query

from app.api.deps import get_repo
from app.models.schemas import GameFeedbackResponse, GameSubmission
from app.services.learning_service import evaluate_game_submission
from app.services.repository import TedalRepository

router = APIRouter(prefix="/api/game", tags=["game"])


@router.post("/submit", response_model=GameFeedbackResponse)
async def submit_game(payload: GameSubmission, repo: TedalRepository = Depends(get_repo)) -> GameFeedbackResponse:
    student = await repo.get_user(payload.student_id)
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
    session_id = await repo.create_or_get_session(payload.student_id, payload.session_id)
    feedback = evaluate_game_submission(payload.scenario_id, payload.selected_sensors)
    feedback_payload = {
        "scenario_id": payload.scenario_id,
        "score": feedback["score"],
        "feedback_en": feedback["feedback_en"],
        "feedback_hi": feedback["feedback_hi"],
    }
    await repo.save_game_feedback(payload.student_id, session_id, feedback_payload)
    return GameFeedbackResponse(student_id=payload.student_id, session_id=session_id, **feedback_payload)


@router.get("/feedback", response_model=GameFeedbackResponse)
async def get_feedback(
    student_id: str = Query(...),
    session_id: str = Query(...),
    repo: TedalRepository = Depends(get_repo),
) -> GameFeedbackResponse:
    data = await repo.get_latest_game_feedback(student_id, session_id)
    if not data:
        raise HTTPException(status_code=404, detail="Feedback not found")
    return GameFeedbackResponse(**data)
