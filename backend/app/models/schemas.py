from __future__ import annotations

from datetime import datetime, timezone
from typing import Dict, List, Literal, Optional

from pydantic import BaseModel, Field


Language = Literal["english", "hinglish"]
StageKey = Literal["welcome", "before_assessment", "socratic_chat", "logic_sandbox", "after_assessment"]
AssessmentType = Literal["before", "after"]


def utc_now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


class StudentCreate(BaseModel):
    name: str = Field(min_length=1, max_length=80)
    grade: int = Field(default=6, ge=6, le=6)
    language_preference: Language = "english"


class StudentProfile(BaseModel):
    student_id: str
    name: str
    grade: int
    language_preference: Language
    created_at: str = Field(default_factory=utc_now_iso)
    current_stage: StageKey = "welcome"
    completed_stages: List[StageKey] = Field(default_factory=list)
    inquiry_rate: float = 0.0


class StageInfo(BaseModel):
    id: StageKey
    order: int
    title_en: str
    title_hi: str
    description_en: str
    description_hi: str


class ProgressUpdateRequest(BaseModel):
    student_id: str
    stage: StageKey
    completed: bool = True
    metadata: Dict[str, str] = Field(default_factory=dict)


class ProgressUpdateResponse(BaseModel):
    student_id: str
    current_stage: StageKey
    completed_stages: List[StageKey]
    updated_at: str = Field(default_factory=utc_now_iso)


class AssessmentQuestion(BaseModel):
    id: str
    text_en: str
    text_hi: str
    options_en: List[str]
    options_hi: List[str]
    answer_index: int
    explanation_en: str
    explanation_hi: str


class AssessmentSubmission(BaseModel):
    student_id: str
    answers: Dict[str, int]
    language: Language = "english"


class AssessmentResult(BaseModel):
    student_id: str
    assessment_type: AssessmentType
    score: float
    total: int
    submitted_at: str = Field(default_factory=utc_now_iso)


class AssessmentComparison(BaseModel):
    student_id: str
    before_score: float
    after_score: float
    improvement: float
    inquiry_rate: float
    engagement_score: float
    summary_en: str
    summary_hi: str


class ChatMessage(BaseModel):
    role: Literal["student", "mentor"]
    content: str = Field(min_length=1)
    language: Language = "english"
    created_at: str = Field(default_factory=utc_now_iso)


class ChatRequest(BaseModel):
    student_id: str
    session_id: Optional[str] = None
    message: str = Field(min_length=1)
    language: Language = "english"


class ChatResponse(BaseModel):
    session_id: str
    mentor_reply: str
    inquiry_rate: float
    student_question_count: int
    response_depth: float
    provider_used: str
    mastery_score: float
    should_end_chat: bool
    learning_outcome_en: str
    learning_outcome_hi: str


class ChatHistoryResponse(BaseModel):
    session_id: str
    messages: List[ChatMessage]


class GameSubmission(BaseModel):
    student_id: str
    session_id: Optional[str] = None
    scenario_id: str
    selected_sensors: List[str]
    language: Language = "english"


class GameFeedbackResponse(BaseModel):
    student_id: str
    session_id: str
    scenario_id: str
    score: float
    feedback_en: str
    feedback_hi: str


class ApiMessage(BaseModel):
    message: str
