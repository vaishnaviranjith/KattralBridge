"""Quiz generation and deterministic answer-evaluation service."""

from __future__ import annotations

from app.core.config import Settings
from app.schemas.quiz import (
    QuizEvaluateRequest,
    QuizEvaluateResponse,
    QuizGenerateRequest,
    QuizGenerateResponse,
)
from app.services.ai_provider import (
    BaseAIProvider,
    ProviderResponseFormatError,
    ProviderUnavailableError,
    build_ai_provider,
)
from app.services.demo_catalog import find_controlled_question_by_id, get_controlled_questions


class QuizNotFoundError(Exception):
    """Raised when evaluation cannot locate the requested question."""


class QuizValidationError(Exception):
    """Raised when submitted answer index is invalid for the question."""


class QuizService:
    """Provides controlled/AI quiz questions and misconception-aware grading."""

    def __init__(self, settings: Settings, provider: BaseAIProvider | None = None) -> None:
        self._settings = settings
        self._provider = provider if provider is not None else build_ai_provider(settings)

    def generate(self, req: QuizGenerateRequest) -> QuizGenerateResponse:
        if self._provider is not None:
            try:
                questions = self._provider.generate_quiz(req.subject, req.topic, req.count)
                return QuizGenerateResponse(
                    source="live_ai",
                    source_label=f"Live AI Quiz ({self._settings.active_model_name})",
                    questions=questions,
                )
            except (ProviderUnavailableError, ProviderResponseFormatError):
                # Controlled bank guarantees reliable practice even if live quiz formatting fails.
                pass

        questions = get_controlled_questions(req.subject, req.topic, req.count)
        return QuizGenerateResponse(
            source="controlled_bank",
            source_label="Controlled Practice Bank (Verified Questions)",
            questions=questions,
        )

    def evaluate(self, req: QuizEvaluateRequest) -> QuizEvaluateResponse:
        question = find_controlled_question_by_id(req.question_id) or req.question_payload
        if question is None:
            raise QuizNotFoundError(f"Question '{req.question_id}' was not found.")

        if req.selected_index < 0 or req.selected_index >= len(question.options):
            raise QuizValidationError("Selected answer index is outside valid options.")

        is_correct = req.selected_index == question.correct_index
        correct_option = question.options[question.correct_index]
        title = "Correct Answer!" if is_correct else "Not Quite — Review Concept"

        return QuizEvaluateResponse(
            question_id=question.id,
            is_correct=is_correct,
            selected_index=req.selected_index,
            correct_index=question.correct_index,
            correct_option=correct_option,
            feedback_title=title,
            explanation=question.explanation,
            misconception_note=question.misconception_note,
        )
