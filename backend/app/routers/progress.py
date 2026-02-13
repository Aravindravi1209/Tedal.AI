from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException

from app.api.deps import get_repo
from app.models.schemas import ProgressUpdateRequest, ProgressUpdateResponse
from app.services.repository import TedalRepository

router = APIRouter(prefix="/api/progress", tags=["progress"])


@router.post("", response_model=ProgressUpdateResponse)
async def update_progress(
    payload: ProgressUpdateRequest,
    repo: TedalRepository = Depends(get_repo),
) -> ProgressUpdateResponse:
    user = await repo.update_progress(payload.student_id, payload.stage, payload.completed)
    if not user:
        raise HTTPException(status_code=404, detail="Student not found")
    return ProgressUpdateResponse(
        student_id=payload.student_id,
        current_stage=user["current_stage"],
        completed_stages=user["completed_stages"],
    )
