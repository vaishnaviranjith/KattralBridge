"""Pydantic schemas for Practice Quizzes generation and evaluation."""

from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, Field, model_validator

QuestionType = Literal["mcq", "true_false"]
DifficultyLevel = Literal["Beginner", "Intermediate", "Advanced"]


class QuizQuestionSchema(BaseModel):
    """Single validated quiz item with misconception-aware feedback."""

    id: str = Field(..., min_length=1, max_length=80)
    topic_id: str = Field(..., min_length=1, max_length=80)
    subject: str = Field(..., min_length=2, max_length=120)
    topic: str = Field(..., min_length=2, max_length=160)
    type: QuestionType
    difficulty: DifficultyLevel = "Beginner"
    prompt: str = Field(..., min_length=5, max_length=600)
    options: list[str] = Field(..., min_length=2, max_length=6)
    correct_index: int = Field(..., ge=0)
    explanation: str = Field(..., min_length=5, max_length=800)
    misconception_note: str = Field(..., min_length=5, max_length=800)

    @model_validator(mode="after")
    def validate_correct_index(self) -> "QuizQuestionSchema":
        if self.correct_index >= len(self.options):
            raise ValueError("correct_index is out of bounds for options.")
        return self


class QuizGenerateRequest(BaseModel):
    """Request to load or generate practice questions for a topic."""

    subject: str = Field(..., min_length=2, max_length=120)
    topic: str = Field(..., min_length=2, max_length=200)
    count: int = Field(default=3, ge=1, le=5)


class QuizGenerateResponse(BaseModel):
    """Validated quiz batch returned to the frontend."""

    source: Literal["controlled_bank", "live_ai"]
    source_label: str
    questions: list[QuizQuestionSchema]


class QuizEvaluateRequest(BaseModel):
    """Submission payload to check an answer against a question."""

    question_id: str = Field(..., min_length=1, max_length=80)
    selected_index: int = Field(..., ge=0, le=5)
    question_payload: QuizQuestionSchema | None = None


class QuizEvaluateResponse(BaseModel):
    """Deterministic grading result with misconception-aware explanation."""

    question_id: str
    is_correct: bool
    selected_index: int
    correct_index: int
    correct_option: str
    feedback_title: str
    explanation: str
    misconception_note: str
