from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException

from app.api.deps import get_repo
from app.models.schemas import StudentCreate, StudentProfile
from app.services.repository import TedalRepository

router = APIRouter(prefix="/api/users", tags=["users"])


@router.post("", response_model=StudentProfile)
async def create_user(payload: StudentCreate, repo: TedalRepository = Depends(get_repo)) -> StudentProfile:
    user = await repo.create_user(payload.model_dump())
    return StudentProfile(**user)


@router.get("/{student_id}", response_model=StudentProfile)
async def get_user(student_id: str, repo: TedalRepository = Depends(get_repo)) -> StudentProfile:
    user = await repo.get_user(student_id)
    if not user:
        raise HTTPException(status_code=404, detail="Student not found")
    return StudentProfile(**user)
