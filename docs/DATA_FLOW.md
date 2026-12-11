# Data Flow Documentation — KattralBridge

**Workspace:** `E:\KattralBridge`

---

## 1. End-to-End Learning Data Flow

```mermaid
flowchart LR
    Learner([Learner]) --> Form[AI Tutor / Quiz Input]
    Form -->|Validate Length & Fields| ClientSvc[Frontend API Client]
    ClientSvc -->|POST /api/tutor/explain| API[FastAPI Backend]
    API -->|Sanitize & Check Env Config| Provider{AI Configured?}
    Provider -- No --> Demo[Prepared Bilingual Knowledge Store]
    Provider -- Yes --> LLM[External AI Provider via HTTPS]
    LLM -->|JSON Schema Validation| Resp[Structured TutorExplanation]
    Demo --> Resp
    Resp -->|Safe Plain-Text Render| TutorUI[AI Tutor View]
    TutorUI -->|Save Action| NotesStore[(localStorage: kattral_notes)]
    TutorUI -->|Practice Quiz CTA| QuizUI[Practice Quiz Engine]
    QuizUI -->|Submit Answer| Eval[Deterministic Quiz Evaluator]
    Eval -->|Feedback + Score| ProgressStore[(localStorage: kattral_progress)]
    ProgressStore --> ProgressUI[Learning Progress & Dashboard]
```

---

## 2. Persistence Keys in Browser Storage

All client persistence stays inside browser `localStorage` under scoped keys:

| Key | Purpose | Cleared By |
|---|---|---|
| `kattral_notes_v1` | User's saved AI summaries + personal notes | Delete Note / Clear All Data |
| `kattral_progress_v1` | Topics studied, quiz attempts, per-question correctness history | Clear All Data |
| `kattral_accessibility_v1` | Text scale, high readability mode, reduced motion, low-data mode, preferred language | Reset Accessibility Settings / Clear All Data |

No API keys, passwords, college identifiers, or personal analytics leave the device.
