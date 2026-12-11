"""FastAPI router exposing KattralBridge health, tutor, and quiz endpoints."""

from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, Request

from app.core.config import Settings, load_settings
from app.schemas.quiz import (
    QuizEvaluateRequest,
    QuizEvaluateResponse,
    QuizGenerateRequest,
    QuizGenerateResponse,
)
from app.schemas.tutor import HealthResponse, TutorExplanationResponse, TutorExplainRequest
from app.services.ai_provider import ProviderResponseFormatError, ProviderUnavailableError
from app.services.quiz_service import QuizNotFoundError, QuizService, QuizValidationError
from app.services.tutor_service import TutorService

router = APIRouter(prefix="/api", tags=["kattralbridge"])


def get_settings(request: Request) -> Settings:
    settings = getattr(request.app.state, "settings", None)
    return settings if isinstance(settings, Settings) else load_settings()


def get_tutor_service(request: Request, settings: Settings = Depends(get_settings)) -> TutorService:
    override = getattr(request.app.state, "tutor_service_override", None)
    return override if isinstance(override, TutorService) else TutorService(settings)


def get_quiz_service(request: Request, settings: Settings = Depends(get_settings)) -> QuizService:
    override = getattr(request.app.state, "quiz_service_override", None)
    return override if isinstance(override, QuizService) else QuizService(settings)


@router.get("/health", response_model=HealthResponse)
def health_check(tutor_service: TutorService = Depends(get_tutor_service)) -> HealthResponse:
    """Return live backend readiness and honest AI configuration state."""
    return tutor_service.get_health()


@router.post("/tutor/explain", response_model=TutorExplanationResponse)
def explain_concept(
    payload: TutorExplainRequest,
    tutor_service: TutorService = Depends(get_tutor_service),
) -> TutorExplanationResponse:
    """Generate a structured explanation or prepared Demo Mode guide."""
    try:
        return tutor_service.explain(payload)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    except ProviderUnavailableError as exc:
        raise HTTPException(status_code=exc.status_code, detail=str(exc)) from exc
    except ProviderResponseFormatError as exc:
        raise HTTPException(
            status_code=502,
            detail="AI provider returned an unexpected format. Try Demo Mode or retry shortly.",
        ) from exc


@router.post("/quiz/generate", response_model=QuizGenerateResponse)
def generate_quiz(
    payload: QuizGenerateRequest,
    quiz_service: QuizService = Depends(get_quiz_service),
) -> QuizGenerateResponse:
    """Return validated practice quiz items for the requested topic."""
    return quiz_service.generate(payload)


@router.post("/quiz/evaluate", response_model=QuizEvaluateResponse)
def evaluate_quiz(
    payload: QuizEvaluateRequest,
    quiz_service: QuizService = Depends(get_quiz_service),
) -> QuizEvaluateResponse:
    """Deterministically evaluate a learner's answer and explain misconceptions."""
    try:
        return quiz_service.evaluate(payload)
    except QuizNotFoundError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
    except QuizValidationError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
