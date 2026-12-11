"""Core configuration loader for KattralBridge backend."""

from __future__ import annotations

import os
from dataclasses import dataclass
from pathlib import Path
from typing import Literal

ProviderKind = Literal["none", "gemini", "openai_compatible"]


def _load_dotenv_file(env_path: Path) -> None:
    """Load key=value pairs from a local .env file without overriding existing OS env vars."""
    if not env_path.is_file():
        return
    try:
        for raw_line in env_path.read_text(encoding="utf-8").splitlines():
            line = raw_line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            key, _, val = line.partition("=")
            key = key.strip()
            val = val.strip().strip('"').strip("'")
            if key and key not in os.environ:
                os.environ[key] = val
    except OSError:
        # Non-fatal: fall back to process environment variables.
        pass


@dataclass(frozen=True)
class Settings:
    """Immutable runtime settings resolved strictly on the backend."""

    ai_provider: ProviderKind
    gemini_api_key: str
    gemini_model: str
    openai_api_key: str
    openai_base_url: str
    openai_model: str
    timeout_seconds: float
    allowed_origins: tuple[str, ...]
    max_input_chars: int

    @property
    def is_ai_configured(self) -> bool:
        """Return True only when an external provider is enabled and has a non-placeholder key."""
        placeholders = {"", "your_gemini_api_key_here", "your_api_key_here"}
        if self.ai_provider == "gemini":
            return self.gemini_api_key.strip() not in placeholders
        if self.ai_provider == "openai_compatible":
            return self.openai_api_key.strip() not in placeholders
        return False

    @property
    def active_model_name(self) -> str:
        """Return active model identifier without exposing credentials."""
        if self.ai_provider == "gemini":
            return self.gemini_model
        if self.ai_provider == "openai_compatible":
            return self.openai_model
        return "prepared-demo-catalog"


def load_settings() -> Settings:
    """Resolve settings from E:\\KattralBridge\\.env (if present) and OS env."""
    project_root = Path(__file__).resolve().parents[3]
    _load_dotenv_file(project_root / ".env")
    _load_dotenv_file(project_root / "backend" / ".env")

    raw_provider = os.getenv("KATTRAL_AI_PROVIDER", "none").strip().lower()
    if raw_provider not in {"none", "gemini", "openai_compatible"}:
        raw_provider = "none"

    try:
        timeout = float(os.getenv("KATTRAL_API_TIMEOUT_SECONDS", "25"))
        if timeout <= 0 or timeout > 120:
            timeout = 25.0
    except ValueError:
        timeout = 25.0

    try:
        max_chars = int(os.getenv("KATTRAL_MAX_INPUT_CHARS", "2000"))
        if max_chars < 100 or max_chars > 10000:
            max_chars = 2000
    except ValueError:
        max_chars = 2000

    origins_raw = os.getenv(
        "KATTRAL_ALLOWED_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173",
    )
    origins = tuple(o.strip() for o in origins_raw.split(",") if o.strip())

    return Settings(
        ai_provider=raw_provider,  # type: ignore[arg-type]
        gemini_api_key=os.getenv("GEMINI_API_KEY", "").strip(),
        gemini_model=os.getenv("GEMINI_MODEL", "gemini-2.5-flash").strip() or "gemini-2.5-flash",
        openai_api_key=os.getenv("OPENAI_API_KEY", "").strip(),
        openai_base_url=(
            os.getenv("OPENAI_BASE_URL", "https://api.openai.com/v1").strip().rstrip("/")
            or "https://api.openai.com/v1"
        ),
        openai_model=os.getenv("OPENAI_MODEL", "gpt-4o-mini").strip() or "gpt-4o-mini",
        timeout_seconds=timeout,
        allowed_origins=origins,
        max_input_chars=max_chars,
    )
