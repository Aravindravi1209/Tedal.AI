from __future__ import annotations

from typing import List

from fastapi import APIRouter

from app.models.schemas import StageInfo
from app.services.learning_service import get_stages

router = APIRouter(prefix="/api/stages", tags=["stages"])


@router.get("", response_model=List[StageInfo])
async def list_stages() -> List[StageInfo]:
    return get_stages()
