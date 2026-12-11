# Data & Privacy Specification — KattralBridge

**Workspace:** `E:\KattralBridge`

---

## 1. Data Minimization Principles

KattralBridge collects **only** what is required to deliver the learning experience:
- **Never requested:** Student names, college IDs, email addresses, login credentials, passwords, grades, or official academic transcripts.
- **No user accounts required:** Learners start studying immediately without sign-up friction.

---

## 2. Local Storage vs. Backend Transmission

| Data Category | Stored Where | Sent to External AI Provider? |
|---|---|---|
| Saved Smart Notes (`kattral_notes_v1`) | Browser `localStorage` only | **No** |
| Quiz Scores & Topics Studied (`kattral_progress_v1`) | Browser `localStorage` only | **No** |
| Accessibility & Language Preferences (`kattral_accessibility_v1`) | Browser `localStorage` only | **No** |
| AI Tutor Query (subject, topic, optional paragraph, language) | Transient request in memory | **Only if** a live AI provider is configured on backend (`KATTRAL_AI_PROVIDER != none`) |

---

## 3. API Secret Handling

- Provider keys (`GEMINI_API_KEY`, `OPENAI_API_KEY`) live **only** in backend server environment variables (`.env`, gitignored).
- Frontend builds never import `.env` secrets and never display secret values in logs or UI responses.
- AI responses are sanitized/rendered as plain structured React text (never injected via `innerHTML` or `dangerouslySetInnerHTML`), preventing XSS from untrusted model strings.

---

## 4. Learner Control Over Data

Learners can export/review their notes anytime and click **"Clear All Local Learning Data"** in Accessibility / Progress Settings to erase all `kattral_*` keys from browser `localStorage` immediately.
