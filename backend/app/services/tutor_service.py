"""Tutor orchestration service coordinating validation, live AI, and honest Demo fallback."""

from __future__ import annotations

from app.core.config import Settings
from app.schemas.tutor import HealthResponse, TutorExplanationResponse, TutorExplainRequest
from app.services.ai_provider import BaseAIProvider, build_ai_provider
from app.services.demo_catalog import get_prepared_tutor_explanation


class TutorService:
    """Handles health checks and structured explanation requests."""

    def __init__(self, settings: Settings, provider: BaseAIProvider | None = None) -> None:
        self._settings = settings
        self._provider = provider if provider is not None else build_ai_provider(settings)

    def get_health(self) -> HealthResponse:
        if self._provider is None:
            ai_status = "demo_mode" if self._settings.ai_provider == "none" else "not_configured"
            msg = (
                "Running in Demo Mode with prepared bilingual engineering examples. "
                "Add a backend .env API key to enable Live AI."
                if ai_status == "demo_mode"
                else f"Provider '{self._settings.ai_provider}' is selected, but API key is not configured."
            )
            return HealthResponse(
                status="ok",
                ai_status=ai_status,
                provider=self._settings.ai_provider,
                model=self._settings.active_model_name,
                ai_configured=False,
                message=msg,
            )

        status_code, msg = self._provider.status()
        return HealthResponse(
            status="ok",
            ai_status=status_code,
            provider=self._settings.ai_provider,
            model=self._settings.active_model_name,
            ai_configured=status_code == "connected",
            message=msg,
        )

    def explain(self, req: TutorExplainRequest) -> TutorExplanationResponse:
        if len(req.context) > self._settings.max_input_chars:
            raise ValueError(
                f"Additional context exceeds the {self._settings.max_input_chars} character limit."
            )

        if self._provider is None:
            reason = (
                "Demo Mode (Prepared Example — No Live AI Key Configured)"
                if self._settings.ai_provider == "none"
                else "Demo Mode (Provider Selected Without API Key)"
            )
            return get_prepared_tutor_explanation(
                subject=req.subject,
                topic=req.topic,
                language=req.language,
                reason_label=reason,
            )

        return self._provider.generate_explanation(req)
