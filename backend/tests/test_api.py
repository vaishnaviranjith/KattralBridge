"""Automated backend tests for KattralBridge API, validation, AI provider handling, and quizzes."""

from __future__ import annotations

import json
import sys
from pathlib import Path

import httpx
from fastapi.testclient import TestClient

# Ensure backend root is importable when pytest runs from repository or backend folder.
BACKEND_DIR = Path(__file__).resolve().parents[1]
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from app.core.config import Settings
from app.main import create_app
from app.services.ai_provider import GeminiAIProvider
from app.services.tutor_service import TutorService


def _demo_settings() -> Settings:
    return Settings(
        ai_provider="none",
        gemini_api_key="",
        gemini_model="gemini-2.5-flash",
        openai_api_key="",
        openai_base_url="https://api.openai.com/v1",
        openai_model="gpt-4o-mini",
        timeout_seconds=10.0,
        allowed_origins=("http://localhost:5173",),
        max_input_chars=2000,
    )


def test_health_demo_mode_honest_status() -> None:
    app = create_app(_demo_settings())
    client = TestClient(app)
    res = client.get("/api/health")
    assert res.status_code == 200
    body = res.json()
    assert body["ai_status"] == "demo_mode"
    assert body["ai_configured"] is False
    assert "Demo Mode" in body["message"]


def test_health_missing_key_reports_not_configured_without_secret_leak() -> None:
    settings = Settings(
        ai_provider="gemini",
        gemini_api_key="your_gemini_api_key_here",
        gemini_model="gemini-2.5-flash",
        openai_api_key="",
        openai_base_url="https://api.openai.com/v1",
        openai_model="gpt-4o-mini",
        timeout_seconds=10.0,
        allowed_origins=("http://localhost:5173",),
        max_input_chars=2000,
    )
    app = create_app(settings)
    client = TestClient(app)
    res = client.get("/api/health")
    assert res.status_code == 200
    body = res.json()
    assert body["ai_status"] == "not_configured"
    assert body["ai_configured"] is False


def test_health_configured_never_leaks_api_key() -> None:
    secret_value = "SUPER_SECRET_GEMINI_KEY_XYZ_12345"
    settings = Settings(
        ai_provider="gemini",
        gemini_api_key=secret_value,
        gemini_model="gemini-2.5-flash",
        openai_api_key="",
        openai_base_url="https://api.openai.com/v1",
        openai_model="gpt-4o-mini",
        timeout_seconds=10.0,
        allowed_origins=("http://localhost:5173",),
        max_input_chars=2000,
    )
    app = create_app(settings)
    client = TestClient(app)
    res = client.get("/api/health")
    assert res.status_code == 200
    assert res.json()["ai_status"] == "connected"
    assert secret_value not in res.text


def test_tutor_rejects_empty_and_oversized_inputs() -> None:
    app = create_app(_demo_settings())
    client = TestClient(app)

    empty_res = client.post(
        "/api/tutor/explain",
        json={"subject": "Operating Systems", "topic": "   ", "language": "tamil_english"},
    )
    assert empty_res.status_code == 422

    long_res = client.post(
        "/api/tutor/explain",
        json={
            "subject": "Operating Systems",
            "topic": "Process Scheduling",
            "context": "x" * 2005,
            "language": "tamil_english",
        },
    )
    assert long_res.status_code == 422

    bad_lang = client.post(
        "/api/tutor/explain",
        json={"subject": "Operating Systems", "topic": "Process Scheduling", "language": "french"},
    )
    assert bad_lang.status_code == 422


def test_tutor_demo_mode_process_scheduling_bilingual() -> None:
    app = create_app(_demo_settings())
    client = TestClient(app)

    for lang in ("tamil_english", "tamil", "english"):
        res = client.post(
            "/api/tutor/explain",
            json={
                "subject": "Operating Systems",
                "topic": "Process Scheduling",
                "language": lang,
            },
        )
        assert res.status_code == 200
        data = res.json()
        assert data["mode"] == "demo"
        assert data["language"] == lang
        assert data["simple_definition"]
        assert data["why_important"]
        assert len(data["step_by_step"]) >= 3
        assert data["practical_example"]
        assert len(data["important_terms"]) >= 3
        assert data["common_misunderstanding"]
        assert data["short_recap"]
        assert data["suggested_practice_question"]
        assert data["related_quiz_topic_id"] == "os-process-scheduling"


def test_tutor_live_ai_mock_success_and_error_handling() -> None:
    secret = "TEST_KEY_SHOULD_NEVER_LEAK"
    live_settings = Settings(
        ai_provider="gemini",
        gemini_api_key=secret,
        gemini_model="gemini-2.5-flash",
        openai_api_key="",
        openai_base_url="https://api.openai.com/v1",
        openai_model="gpt-4o-mini",
        timeout_seconds=5.0,
        allowed_origins=("http://localhost:5173",),
        max_input_chars=2000,
    )

    valid_ai_json = {
        "simple_definition": "Virtual memory lets programs use more RAM addresses than physical memory.",
        "why_important": "Allows multitasking safely with memory isolation.",
        "step_by_step": ["Step 1: Divide into pages", "Step 2: Map via Page Table"],
        "practical_example": "Using disk swap space when RAM fills up.",
        "important_terms": [{"term": "Page Table", "meaning": "Maps virtual pages to physical frames."}],
        "common_misunderstanding": "Virtual memory does not speed up RAM; swap disk access is slower.",
        "short_recap": "Virtual addresses map cleanly to physical frames.",
        "suggested_practice_question": "Which hardware unit accelerates virtual-to-physical translation?",
    }

    def ok_handler(request: httpx.Request) -> httpx.Response:
        return httpx.Response(
            200,
            json={"candidates": [{"content": {"parts": [{"text": json.dumps(valid_ai_json)}]}}]},
        )

    app = create_app(live_settings)
    ok_client = httpx.Client(transport=httpx.MockTransport(ok_handler))
    app.state.tutor_service_override = TutorService(
        live_settings, provider=GeminiAIProvider(live_settings, http_client=ok_client)
    )
    client = TestClient(app)
    res = client.post(
        "/api/tutor/explain",
        json={"subject": "Operating Systems", "topic": "Virtual Memory", "language": "tamil_english"},
    )
    assert res.status_code == 200
    assert res.json()["mode"] == "live_ai"
    assert secret not in res.text

    # Timeout case -> 504
    def timeout_handler(request: httpx.Request) -> httpx.Response:
        raise httpx.TimeoutException("Timed out")

    timeout_client = httpx.Client(transport=httpx.MockTransport(timeout_handler))
    app.state.tutor_service_override = TutorService(
        live_settings, provider=GeminiAIProvider(live_settings, http_client=timeout_client)
    )
    timeout_res = client.post(
        "/api/tutor/explain",
        json={"subject": "Operating Systems", "topic": "Virtual Memory", "language": "english"},
    )
    assert timeout_res.status_code == 504
    assert secret not in timeout_res.text

    # Malformed JSON case -> 502
    def bad_json_handler(request: httpx.Request) -> httpx.Response:
        return httpx.Response(
            200,
            json={"candidates": [{"content": {"parts": [{"text": "NOT VALID JSON AT ALL"}]}}]},
        )

    bad_client = httpx.Client(transport=httpx.MockTransport(bad_json_handler))
    app.state.tutor_service_override = TutorService(
        live_settings, provider=GeminiAIProvider(live_settings, http_client=bad_client)
    )
    bad_res = client.post(
        "/api/tutor/explain",
        json={"subject": "Operating Systems", "topic": "Virtual Memory", "language": "english"},
    )
    assert bad_res.status_code == 502
    assert secret not in bad_res.text

    # Non-JSON HTML upstream response with HTTP 200 -> 502 (never 500)
    def html_200_handler(request: httpx.Request) -> httpx.Response:
        return httpx.Response(200, text="<html><body>Bad gateway page</body></html>")

    html_client = httpx.Client(transport=httpx.MockTransport(html_200_handler))
    app.state.tutor_service_override = TutorService(
        live_settings, provider=GeminiAIProvider(live_settings, http_client=html_client)
    )
    html_res = client.post(
        "/api/tutor/explain",
        json={"subject": "Operating Systems", "topic": "Virtual Memory", "language": "english"},
    )
    assert html_res.status_code == 502
    assert html_res.headers.get("x-content-type-options") == "nosniff"
    assert secret not in html_res.text


def test_quiz_generate_and_deterministic_evaluation() -> None:
    app = create_app(_demo_settings())
    client = TestClient(app)

    gen = client.post(
        "/api/quiz/generate",
        json={"subject": "Operating Systems", "topic": "Process Scheduling", "count": 3},
    )
    assert gen.status_code == 200
    q_data = gen.json()
    assert q_data["source"] == "controlled_bank"
    assert len(q_data["questions"]) == 3
    first_q = q_data["questions"][0]

    # Correct submission
    right = client.post(
        "/api/quiz/evaluate",
        json={"question_id": first_q["id"], "selected_index": first_q["correct_index"]},
    )
    assert right.status_code == 200
    assert right.json()["is_correct"] is True
    assert right.json()["explanation"]

    # Incorrect submission
    wrong_index = (first_q["correct_index"] + 1) % len(first_q["options"])
    wrong = client.post(
        "/api/quiz/evaluate",
        json={"question_id": first_q["id"], "selected_index": wrong_index},
    )
    assert wrong.status_code == 200
    assert wrong.json()["is_correct"] is False
    assert wrong.json()["misconception_note"]

    # Out of bounds index
    oob = client.post(
        "/api/quiz/evaluate",
        json={"question_id": first_q["id"], "selected_index": 5},
    )
    assert oob.status_code == 422
