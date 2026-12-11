"""Pydantic schemas for AI Tutor and system health endpoints."""

from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, Field, field_validator

LanguageCode = Literal["tamil_english", "tamil", "english"]
ExplanationMode = Literal["live_ai", "demo"]
AIStatusCode = Literal["connected", "not_configured", "temporarily_unavailable", "demo_mode"]


class TutorExplainRequest(BaseModel):
    """Validated learner query sent to the AI Tutor endpoint."""

    subject: str = Field(..., min_length=2, max_length=120)
    topic: str = Field(..., min_length=2, max_length=200)
    context: str = Field(default="", max_length=2000)
    language: LanguageCode = Field(default="tamil_english")

    @field_validator("subject", "topic", mode="before")
    @classmethod
    def strip_required_text(cls, value: object) -> str:
        if not isinstance(value, str):
            raise ValueError("Must be a text string.")
        cleaned = " ".join(value.strip().split())
        if len(cleaned) < 2:
            raise ValueError("Please enter at least 2 characters.")
        return cleaned

    @field_validator("context", mode="before")
    @classmethod
    def strip_optional_context(cls, value: object) -> str:
        if value is None:
            return ""
        if not isinstance(value, str):
            raise ValueError("Context must be a text string.")
        return value.strip()


class KeyTerm(BaseModel):
    """Important technical term paired with a concise explanation."""

    term: str = Field(..., min_length=1, max_length=120)
    meaning: str = Field(..., min_length=2, max_length=500)


class TutorExplanationResponse(BaseModel):
    """Structured 8-section learning explanation rendered by the Tutor UI."""

    topic: str
    subject: str
    language: LanguageCode
    mode: ExplanationMode
    mode_label: str
    provider_used: str
    simple_definition: str = Field(..., min_length=5)
    why_important: str = Field(..., min_length=5)
    step_by_step: list[str] = Field(..., min_length=1)
    practical_example: str = Field(..., min_length=5)
    important_terms: list[KeyTerm] = Field(..., min_length=1)
    common_misunderstanding: str = Field(..., min_length=5)
    short_recap: str = Field(..., min_length=5)
    suggested_practice_question: str = Field(..., min_length=5)
    verification_notice: str
    related_quiz_topic_id: str | None = None


class HealthResponse(BaseModel):
    """Honest status report of backend readiness and AI provider availability."""

    status: Literal["ok"]
    ai_status: AIStatusCode
    provider: str
    model: str
    ai_configured: bool
    message: str
