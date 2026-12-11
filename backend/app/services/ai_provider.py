"""Provider abstraction for KattralBridge AI integration.

All API credentials stay strictly inside backend memory/environment variables.
"""

from __future__ import annotations

import json
import re
from abc import ABC, abstractmethod
from typing import Any

import httpx

from app.core.config import Settings
from app.schemas.quiz import QuizQuestionSchema
from app.schemas.tutor import (
    AIStatusCode,
    LanguageCode,
    TutorExplanationResponse,
    TutorExplainRequest,
)
from app.services.demo_catalog import VERIFICATION_NOTICE, _match_topic_key


class ProviderUnavailableError(Exception):
    """Raised when an external AI provider times out or rejects the request."""

    def __init__(self, message: str, status_code: int = 502) -> None:
        super().__init__(message)
        self.status_code = status_code


class ProviderResponseFormatError(Exception):
    """Raised when an external AI response fails JSON or schema validation."""


def _extract_json_object(raw_text: str) -> dict[str, Any]:
    """Safely extract a JSON object from raw LLM output, stripping code fences if present."""
    text = raw_text.strip()
    fence_match = re.search(r"```(?:json)?\s*(\{.*\})\s*```", text, flags=re.DOTALL)
    if fence_match:
        text = fence_match.group(1).strip()
    try:
        parsed = json.loads(text)
    except json.JSONDecodeError as exc:
        raise ProviderResponseFormatError("AI response was not valid JSON.") from exc
    if not isinstance(parsed, dict):
        raise ProviderResponseFormatError("AI response JSON root must be an object.")
    return parsed


def _build_tutor_prompt(req: TutorExplainRequest) -> str:
    """Build strict structured prompt instructing bilingual pedagogical formatting."""
    lang_guidance = {
        "tamil_english": (
            "Write in natural, student-friendly Tamil + English (Tanglish/bilingual). "
            "Explain concepts clearly in simple Tamil sentences while keeping essential engineering "
            "terms in English and explaining what each term means."
        ),
        "tamil": (
            "Write explanations primarily in clear, modern Tamil suitable for engineering students, "
            "keeping standard technical terms alongside their Tamil meaning."
        ),
        "english": (
            "Write in plain, jargon-light English suited for undergraduate engineering learners."
        ),
    }[req.language]

    context_line = f"\nStudent's extra paragraph/question: {req.context}" if req.context else ""
    return (
        "You are KattralBridge, an accessible engineering learning tutor.\n"
        f"Subject: {req.subject}\n"
        f"Topic: {req.topic}{context_line}\n"
        f"Language requirement: {lang_guidance}\n"
        "Accuracy requirement: Do NOT invent textbook citations or page numbers. Be honest about scope.\n"
        "Return ONLY valid JSON (no markdown outside JSON) with these exact keys:\n"
        "{\n"
        '  "simple_definition": "string",\n'
        '  "why_important": "string",\n'
        '  "step_by_step": ["Step 1 ...", "Step 2 ...", "Step 3 ..."],\n'
        '  "practical_example": "string",\n'
        '  "important_terms": [{"term": "string", "meaning": "string"}],\n'
        '  "common_misunderstanding": "string",\n'
        '  "short_recap": "string",\n'
        '  "suggested_practice_question": "string"\n'
        "}"
    )


def _validate_tutor_payload(
    payload: dict[str, Any],
    req: TutorExplainRequest,
    provider_label: str,
    model_name: str,
) -> TutorExplanationResponse:
    """Validate LLM JSON payload against strict Pydantic output schema."""
    try:
        return TutorExplanationResponse(
            topic=req.topic,
            subject=req.subject,
            language=req.language,
            mode="live_ai",
            mode_label=f"Live AI ({provider_label}: {model_name})",
            provider_used=f"{provider_label}:{model_name}",
            simple_definition=str(payload["simple_definition"]).strip(),
            why_important=str(payload["why_important"]).strip(),
            step_by_step=[str(s).strip() for s in payload["step_by_step"] if str(s).strip()],
            practical_example=str(payload["practical_example"]).strip(),
            important_terms=payload["important_terms"],
            common_misunderstanding=str(payload["common_misunderstanding"]).strip(),
            short_recap=str(payload["short_recap"]).strip(),
            suggested_practice_question=str(payload["suggested_practice_question"]).strip(),
            verification_notice=VERIFICATION_NOTICE,
            related_quiz_topic_id=_match_topic_key(req.topic, req.subject),
        )
    except Exception as exc:
        raise ProviderResponseFormatError(
            f"AI response failed schema validation: {exc}"
        ) from exc


class BaseAIProvider(ABC):
    """Abstract interface for LLM tutor & quiz backends."""

    @abstractmethod
    def status(self) -> tuple[AIStatusCode, str]:
        """Return honest (ai_status, human_message) pair."""

    @abstractmethod
    def generate_explanation(self, req: TutorExplainRequest) -> TutorExplanationResponse:
        """Call upstream LLM and return schema-validated TutorExplanationResponse."""

    @abstractmethod
    def generate_quiz(self, subject: str, topic: str, count: int) -> list[QuizQuestionSchema]:
        """Generate and validate structured quiz items for a topic."""


class GeminiAIProvider(BaseAIProvider):
    """Google Gemini REST API adapter using server-side GEMINI_API_KEY."""

    def __init__(self, settings: Settings, http_client: httpx.Client | None = None) -> None:
        self._settings = settings
        self._client = http_client

    def status(self) -> tuple[AIStatusCode, str]:
        if not self._settings.is_ai_configured:
            return ("not_configured", "Gemini selected, but GEMINI_API_KEY is missing or placeholder.")
        return ("connected", f"Gemini configured ({self._settings.gemini_model}).")

    def _call_gemini(self, prompt: str) -> str:
        url = (
            f"https://generativelanguage.googleapis.com/v1beta/models/"
            f"{self._settings.gemini_model}:generateContent"
        )
        headers = {
            "Content-Type": "application/json",
            "x-goog-api-key": self._settings.gemini_api_key,
        }
        body = {
            "contents": [{"parts": [{"text": prompt}]}],
            "generationConfig": {"responseMimeType": "application/json", "temperature": 0.3},
        }
        try:
            if self._client is not None:
                resp = self._client.post(url, headers=headers, json=body, timeout=self._settings.timeout_seconds)
            else:
                with httpx.Client(timeout=self._settings.timeout_seconds) as client:
                    resp = client.post(url, headers=headers, json=body)
        except httpx.TimeoutException as exc:
            raise ProviderUnavailableError(
                "AI service timed out while generating explanation.", status_code=504
            ) from exc
        except httpx.HTTPError as exc:
            raise ProviderUnavailableError(
                "Unable to reach external AI provider right now.", status_code=502
            ) from exc

        if resp.status_code >= 400:
            raise ProviderUnavailableError(
                f"External AI provider returned HTTP {resp.status_code}.", status_code=502
            )

        try:
            data = resp.json()
            return data["candidates"][0]["content"]["parts"][0]["text"]
        except (ValueError, KeyError, IndexError, TypeError) as exc:
            raise ProviderResponseFormatError("Unexpected Gemini response payload structure.") from exc

    def generate_explanation(self, req: TutorExplainRequest) -> TutorExplanationResponse:
        raw = self._call_gemini(_build_tutor_prompt(req))
        parsed = _extract_json_object(raw)
        return _validate_tutor_payload(parsed, req, "Gemini", self._settings.gemini_model)

    def generate_quiz(self, subject: str, topic: str, count: int) -> list[QuizQuestionSchema]:
        prompt = (
            f"Create {count} accurate engineering practice quiz questions for Subject='{subject}', Topic='{topic}'.\n"
            "Use 'mcq' (4 options) or 'true_false' (2 options: ['True', 'False']).\n"
            "Return ONLY valid JSON: {\"questions\": [{\"id\": \"ai-1\", \"topic_id\": \"ai-custom\", "
            f"\"subject\": \"{subject}\", \"topic\": \"{topic}\", \"type\": \"mcq\", "
            "\"difficulty\": \"Beginner\", \"prompt\": \"...\", \"options\": [\"...\", \"...\"], "
            "\"correct_index\": 0, \"explanation\": \"...\", \"misconception_note\": \"...\"}]}"
        )
        raw = self._call_gemini(prompt)
        parsed = _extract_json_object(raw)
        items = parsed.get("questions")
        if not isinstance(items, list) or not items:
            raise ProviderResponseFormatError("Quiz JSON did not include a non-empty 'questions' array.")
        return [QuizQuestionSchema(**item) for item in items[:count]]


class OpenAICompatibleProvider(BaseAIProvider):
    """OpenAI-compatible REST adapter using server-side OPENAI_API_KEY."""

    def __init__(self, settings: Settings, http_client: httpx.Client | None = None) -> None:
        self._settings = settings
        self._client = http_client

    def status(self) -> tuple[AIStatusCode, str]:
        if not self._settings.is_ai_configured:
            return ("not_configured", "OpenAI-compatible provider selected, but OPENAI_API_KEY is missing.")
        return ("connected", f"OpenAI-compatible provider configured ({self._settings.openai_model}).")

    def _call_chat(self, prompt: str) -> str:
        url = f"{self._settings.openai_base_url}/chat/completions"
        headers = {
            "Content-Type": "application/json",
            "Authorization": f"Bearer {self._settings.openai_api_key}",
        }
        body = {
            "model": self._settings.openai_model,
            "temperature": 0.3,
            "response_format": {"type": "json_object"},
            "messages": [
                {"role": "system", "content": "You return strictly valid JSON matching the requested schema."},
                {"role": "user", "content": prompt},
            ],
        }
        try:
            if self._client is not None:
                resp = self._client.post(url, headers=headers, json=body, timeout=self._settings.timeout_seconds)
            else:
                with httpx.Client(timeout=self._settings.timeout_seconds) as client:
                    resp = client.post(url, headers=headers, json=body)
        except httpx.TimeoutException as exc:
            raise ProviderUnavailableError(
                "AI service timed out while generating explanation.", status_code=504
            ) from exc
        except httpx.HTTPError as exc:
            raise ProviderUnavailableError(
                "Unable to reach external AI provider right now.", status_code=502
            ) from exc

        if resp.status_code >= 400:
            raise ProviderUnavailableError(
                f"External AI provider returned HTTP {resp.status_code}.", status_code=502
            )

        try:
            data = resp.json()
            return data["choices"][0]["message"]["content"]
        except (ValueError, KeyError, IndexError, TypeError) as exc:
            raise ProviderResponseFormatError("Unexpected OpenAI-compatible response structure.") from exc

    def generate_explanation(self, req: TutorExplainRequest) -> TutorExplanationResponse:
        raw = self._call_chat(_build_tutor_prompt(req))
        parsed = _extract_json_object(raw)
        return _validate_tutor_payload(parsed, req, "OpenAI-Compatible", self._settings.openai_model)

    def generate_quiz(self, subject: str, topic: str, count: int) -> list[QuizQuestionSchema]:
        prompt = (
            f"Create {count} engineering practice questions for Subject='{subject}', Topic='{topic}'.\n"
            "Return ONLY valid JSON: {\"questions\": [{\"id\": \"ai-1\", \"topic_id\": \"ai-custom\", "
            f"\"subject\": \"{subject}\", \"topic\": \"{topic}\", \"type\": \"mcq\", "
            "\"difficulty\": \"Beginner\", \"prompt\": \"...\", \"options\": [\"...\", \"...\"], "
            "\"correct_index\": 0, \"explanation\": \"...\", \"misconception_note\": \"...\"}]}"
        )
        raw = self._call_chat(prompt)
        parsed = _extract_json_object(raw)
        items = parsed.get("questions")
        if not isinstance(items, list) or not items:
            raise ProviderResponseFormatError("Quiz JSON did not include a non-empty 'questions' array.")
        return [QuizQuestionSchema(**item) for item in items[:count]]


def build_ai_provider(settings: Settings, http_client: httpx.Client | None = None) -> BaseAIProvider | None:
    """Instantiate configured AI provider, or return None when operating in honest Demo mode."""
    if not settings.is_ai_configured:
        return None
    if settings.ai_provider == "gemini":
        return GeminiAIProvider(settings, http_client=http_client)
    if settings.ai_provider == "openai_compatible":
        return OpenAICompatibleProvider(settings, http_client=http_client)
    return None
