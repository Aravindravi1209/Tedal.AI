from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException

from app.api.deps import get_repo
from app.models.schemas import AssessmentComparison, AssessmentResult, AssessmentSubmission
from app.services.learning_service import compute_inquiry_metrics, score_assessment
from app.services.repository import TedalRepository

router = APIRouter(prefix="/api/assessment", tags=["assessment"])


async def _submit_assessment(
    assessment_type: str,
    payload: AssessmentSubmission,
    repo: TedalRepository,
) -> AssessmentResult:
    student = await repo.get_user(payload.student_id)
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
    score = score_assessment(payload.answers)
    total = 8
    await repo.save_assessment(
        payload.student_id,
        assessment_type,
        {"answers": payload.answers, "score": score, "total": total, "language": payload.language},
    )
    return AssessmentResult(student_id=payload.student_id, assessment_type=assessment_type, score=score, total=total)


@router.post("/before", response_model=AssessmentResult)
async def submit_before(payload: AssessmentSubmission, repo: TedalRepository = Depends(get_repo)) -> AssessmentResult:
    return await _submit_assessment("before", payload, repo)


@router.post("/after", response_model=AssessmentResult)
async def submit_after(payload: AssessmentSubmission, repo: TedalRepository = Depends(get_repo)) -> AssessmentResult:
    return await _submit_assessment("after", payload, repo)


@router.get("/results/{student_id}", response_model=AssessmentComparison)
async def get_results(student_id: str, repo: TedalRepository = Depends(get_repo)) -> AssessmentComparison:
    user = await repo.get_user(student_id)
    if not user:
        raise HTTPException(status_code=404, detail="Student not found")

    before = await repo.get_assessment(student_id, "before")
    after = await repo.get_assessment(student_id, "after")
    if not before or not after:
        raise HTTPException(status_code=400, detail="Both before and after assessments are required")

    inquiry_rate = float(user.get("inquiry_rate", 0.0))
    messages = await repo.get_chat_history(user.get("active_session_id", ""))
    student_messages = [item["content"] for item in messages if item.get("role") == "student"]
    metrics = compute_inquiry_metrics(student_messages)
    engagement = metrics["engagement_score"]

    before_score = float(before.get("score", 0.0))
    after_score = float(after.get("score", 0.0))
    improvement = round(after_score - before_score, 2)
    summary_en = f"Score improved by {improvement} points. Inquiry rate: {inquiry_rate}."
    summary_hi = f"Score me {improvement} points ka improvement. Inquiry rate: {inquiry_rate}."

    return AssessmentComparison(
        student_id=student_id,
        before_score=before_score,
        after_score=after_score,
        improvement=improvement,
        inquiry_rate=inquiry_rate,
        engagement_score=engagement,
        summary_en=summary_en,
        summary_hi=summary_hi,
    )
