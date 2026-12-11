# System Design & Architecture — KattralBridge

**Standard Alignment:** *SWEBOK v4.0a (Chapter 2: Software Architecture & Chapter 3: Software Design)*  
**Workspace:** `E:\KattralBridge`

---

## 1. Architectural Style & Rationale

KattralBridge uses a **modular two-tier client-server architecture**:
1. **Frontend (React + TypeScript + Vite):** Handles accessible UI rendering, bilingual controls, curated starter concept & quiz datasets, Web Speech API synthesis, and local browser persistence (`localStorage`) for Notes, Learning Progress, and Accessibility preferences.
2. **Backend (Python FastAPI):** Acts as a lightweight security & AI orchestration boundary. It validates requests, enforces timeouts, reads API credentials solely from server-side environment variables, normalizes structured JSON outputs from external LLM providers, and serves honest Demo/Offline explanations when no provider key is configured.

Why this architecture fits a student developer and modest hardware:
- Zero database server installation required on Windows 11 (local learner state stays fast and private in `localStorage`).
- No local GPU or multi-gigabyte model downloads.
- Clean separation of concerns without unnecessary microservices.

---

## 2. System Architecture Diagram

```mermaid
flowchart TB
    subgraph Browser["Learner Browser (React + Vite + TypeScript)"]
        UI["7 Pages & Design System\n(#0B4F3E Green / #F57C00 Orange / #F6EBD3 Cream)"]
        A11y["Accessibility Context\n(Text Scale, High Readability, Reduced Motion, Low-Data, Web Speech TTS)"]
        Store["Local Persistence Service\n(localStorage: Notes, Progress, Preferences)"]
        StaticData["Curated Engineering Dataset\n(Starter Concepts & Controlled Quizzes)"]
        ApiClient["Frontend API Client\n(Timeout-guarded Fetch)"]
    end

    subgraph Backend["FastAPI Backend (Python 3.14, localhost:8000)"]
        Routes["API Router (/api/health, /api/tutor/explain, /api/quiz/*)"]
        Validator["Pydantic Input & Output Validation\n(Max length, required 8 sections)"]
        TutorSvc["Tutor Service\n(Prompt Builder + Prepared Bilingual Demo Catalog)"]
        QuizSvc["Quiz Service\n(Deterministic Scoring & Misconception Feedback)"]
        Provider["AIProvider Abstraction\n(None/Demo | Gemini REST | OpenAI-Compatible REST)"]
    end

    ExtAI["External LLM Provider API\n(Optional, HTTPS, Env-Var API Key)"]

    UI --> A11y
    UI --> Store
    UI --> StaticData
    UI --> ApiClient
    ApiClient -- "JSON over HTTP" --> Routes
    Routes --> Validator
    Validator --> TutorSvc
    Validator --> QuizSvc
    TutorSvc --> Provider
    QuizSvc --> Provider
    Provider -- "HTTPS + Server API Key (when configured)" --> ExtAI
```

---

## 3. Frontend Component Architecture

```mermaid
flowchart LR
    App["App.tsx (Router & Context Providers)"]
    App --> Shell["AppShell (SkipLink + Topbar + Sidebar/MobileNav)"]
    App --> P1["DashboardPage"]
    App --> P2["TutorPage (Input + 8-Part Explanation + Step Cards + Quiz CTA)"]
    App --> P3["ConceptsPage (Subject Filter + Concept Detail)"]
    App --> P4["NotesPage (CRUD + Search + AI vs Personal Distinction)"]
    App --> P5["QuizzesPage (MCQ/TF Runner + Misconception Feedback)"]
    App --> P6["ProgressPage (Honest Metrics + Reset)"]
    App --> P7["AccessibilityPage (Scale + Readability + TTS + Low-Data)"]
```

---

## 4. Core Learning Workflow Diagram

```mermaid
flowchart TD
    S1["1. Open AI Tutor or Concepts"] --> S2["2. Enter Topic & Select Language (Tamil + English / Tamil / English)"]
    S2 --> S3["3. Request Explanation"]
    S3 --> CheckKey{"AI Provider Configured?"}
    CheckKey -- "Yes & Healthy" --> LiveAI["Live Provider Structured JSON (Validated)"]
    CheckKey -- "No / Unconfigured" --> DemoFallback["Prepared Bilingual Demo Explanation (Explicitly Labelled)"]
    LiveAI --> S4["4. Understand 8-Part Breakdown + Listen via TTS / Save Smart Note"]
    DemoFallback --> S4
    S4 --> S5["5. Launch Practice Quiz for Concept"]
    S5 --> S6["6. Submit Answer -> Deterministic Evaluation + Misconception Feedback"]
    S6 --> S7["7. Save Result to LocalStorage & Refresh Learning Progress"]
```

---

## 5. Core Data Models

### 5.1 Structured Tutor Explanation (`TutorExplanation`)
```json
{
  "topic": "Process Scheduling",
  "subject": "Operating Systems",
  "language": "tamil_english",
  "mode": "demo",
  "mode_label": "Demo Mode (Prepared Example — No Live AI Key Configured)",
  "simple_definition": "...",
  "why_important": "...",
  "step_by_step": ["Step 1 ...", "Step 2 ...", "Step 3 ..."],
  "practical_example": "...",
  "important_terms": [{ "term": "Ready Queue", "meaning": "..." }],
  "common_misunderstanding": "...",
  "short_recap": "...",
  "suggested_practice_question": "...",
  "verification_notice": "Review academic definitions against your course textbook or syllabus.",
  "related_quiz_topic_id": "os-process-scheduling"
}
```

### 5.2 Quiz Question (`QuizQuestion`) & Evaluation (`QuizFeedback`)
- `id`, `topicId`, `subject`, `type` (`"mcq"` | `"true_false"`), `difficulty` (`"Beginner"` | `"Intermediate"` | `"Advanced"`), `prompt`, `options[]`, `correctIndex`, `explanation`, `misconceptionNote`.

### 5.3 Smart Note (`SmartNote`)
- `id`, `title`, `subject`, `topic`, `language`, `aiSummary`, `personalNotes`, `createdAt`, `updatedAt`.

### 5.4 Learning Progress (`LearningProgress`)
- `topicsStudied`: array of `{ topic, subject, studiedAt, source }`
- `quizAttempts`: array of `{ id, topicId, topic, subject, totalQuestions, correctCount, incorrectCount, attemptedAt, details[] }`
- Computed at render time (never stored as inflated static percentages).

---

## 6. Backend API Contract

| Method & Path | Purpose | Request Body | Response / Status Codes |
|---|---|---|---|
| `GET /api/health` | Report backend readiness and **actual** AI provider state (`connected`, `not_configured`, `temporarily_unavailable`, `demo_mode`) | None | `200 OK` `{ status, ai_status, provider, model, ai_configured, message }` |
| `POST /api/tutor/explain` | Generate or retrieve structured 8-section explanation | `{ subject, topic, context?, language }` | `200 OK` `TutorExplanation`; `422` invalid/empty/oversized input; `502/504` upstream failure with structured error detail |
| `POST /api/quiz/generate` | Return validated quiz questions (controlled bank or validated live AI) for a topic | `{ subject, topic, count? }` | `200 OK` `{ source, questions[] }`; `422` validation failure |
| `POST /api/quiz/evaluate` | Server-side deterministic answer evaluation for controlled/supplied questions | `{ question_id?, selected_index, question_payload? }` | `200 OK` `{ is_correct, correct_index, explanation, misconception_note }` |

---

## 7. Error-Handling Strategy

1. **Client Validation First, Backend Validation Always:** Empty or >2000-char tutor inputs are blocked gracefully in the UI with clear inline errors (`role="alert"`) and strictly re-validated by FastAPI Pydantic models.
2. **Honest AI Status Reporting:** The frontend polls `/api/health` on load (skipped in Low-Data auto-refresh, triggered manually when needed) and displays the exact backend state—never faking "Connected" when `KATTRAL_AI_PROVIDER=none` or when a probe/request fails.
3. **Upstream Failure Recovery:** Timeouts (`httpx.TimeoutException`), HTTP 4xx/5xx from Gemini/OpenAI, or unparseable JSON responses return structured HTTP 502/504 JSON with an actionable user message plus an explicit option to view a labelled Prepared Demo example if one exists for the topic.
4. **Storage Honesty:** Every `localStorage` read/write returns `{ ok: boolean; error?: string }` so quota or private-browsing failures surface an explicit error banner instead of a fake "Saved!" toast.
