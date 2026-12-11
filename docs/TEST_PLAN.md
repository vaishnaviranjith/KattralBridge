# Software Test Plan & Usability Evaluation Plan — KattralBridge

**Standard Alignment:** *SWEBOK v4.0a (Chapter 5: Software Testing)*  
**Workspace:** `E:\KattralBridge`

---

## 1. Testing Methods Covered

1. **Unit Testing:** Backend schemas/services (`pytest`) and frontend pure utilities/quiz/progress/storage/notes logic (`vitest`).
2. **Integration Testing:** FastAPI `TestClient` tests across `/api/health`, `/api/tutor/explain`, `/api/quiz/generate`, `/api/quiz/evaluate`, including mocked provider failures/timeouts/invalid JSON.
3. **Boundary-Value & Equivalence Partitioning:**
   - Topic input length: `0` (empty -> 422), `1–2` chars (too short -> 422), `3–2000` chars (valid -> 200), `2001+` chars (oversized -> 422).
   - Languages: `tamil`, `english`, `tamil_english`, invalid language (`french` -> 422).
   - Quiz selection indices: negative/out-of-bounds (`-1`, `99` -> 422), valid bounds (`0..options.length-1` -> 200).
4. **Functional & Regression Testing:** Full UI workflow tests after fixes covering Tutor, Concepts, Quizzes, Notes, Progress, and Accessibility modes.
5. **Usability & Responsive Testing:** Desktop (`1280x800`), Tablet (`768x1024`), Mobile (`375x812`) viewport verification plus keyboard-only navigation check.

---

## 2. Planned Test Cases

| Test ID | Req ID | Area | Condition / Steps | Expected Result |
|---|---|---|---|---|
| `TC-BE-01` | FR-003 | Health | `GET /api/health` with `KATTRAL_AI_PROVIDER=none` | `ai_status == "demo_mode"`, `ai_configured == false` |
| `TC-BE-02` | FR-001 | Tutor Validation | `POST /api/tutor/explain` with empty topic `""` | HTTP 422 validation error |
| `TC-BE-03` | FR-001 | Tutor Boundary | `POST /api/tutor/explain` with `2001` chars context/topic | HTTP 422 validation error |
| `TC-BE-04` | FR-001, FR-002 | Tutor Demo Mode | Valid `"Process Scheduling"` + `"tamil_english"` with no API key | HTTP 200, `mode == "demo"`, all 8 structured fields populated |
| `TC-BE-05` | FR-003, NFR-004 | Upstream Timeout | Mock external AI client raising `httpx.TimeoutException` | HTTP 504 with clean `"Temporarily unavailable"` detail |
| `TC-BE-06` | NFR-004 | Malformed AI JSON | Mock external AI returning non-JSON / missing fields | HTTP 502 schema validation error; never crashes server |
| `TC-BE-07` | FR-006, FR-007 | Quiz Evaluate | Submit correct & incorrect option indices to `/api/quiz/evaluate` | Deterministic `is_correct`, `explanation`, and `misconception_note` |
| `TC-BE-08` | NFR-003 | Security | Verify `/api/health` and error payloads never leak API key strings | Secret substring absent from all outputs |
| `TC-FE-01..06` | FR-005 | Smart Notes | Create, read, update, search, filter, delete, persistence round-trip, storage failure guard | CRUD succeeds; storage errors return `{ ok: false }` honestly |
| `TC-FE-07..11` | FR-006..08 | Quiz & Progress | Score calculation, empty state vs multiple attempts, accurate topic percentages | Honest totals matching actual quiz submissions |
| `TC-A11Y-01..05` | FR-009, NFR-001 | Accessibility | Text scale classes, readability mode, low-data toggle, TTS voice capability check, keyboard tab/skip link | Settings persist & DOM attributes/classes update cleanly |
| `TC-E2E-01..04` | Core Demo | End-to-End Flow | Tutor ("Process Scheduling", Tamil+English) -> Read 8 sections -> Click Practice Quiz -> Submit Answer -> Check Feedback -> Verify Progress page updated -> Check Desktop & Mobile | Complete core flow works with zero console/server errors |

---

## 3. Learner Usability Evaluation Plan (For Judging / Post-Hackathon Field Study)

*Note: No real student evaluation statistics are fabricated here. Below is the structured evaluation protocol ready to run with engineering students.*

### 3.1 Usability Test Procedure (15 Minutes per Student)
1. **Setup:** Provide laptop (or mobile browser) open to KattralBridge without prior coaching.
2. **Task 1 (Comprehension):** Ask the learner to get a Tamil + English explanation for *"Process Scheduling in Operating Systems"* and read the step-by-step section.
3. **Task 2 (Practice & Feedback):** Ask the learner to click **Practice Quiz**, answer 2 questions, and explain in their own words what mistake they noticed from the feedback.
4. **Task 3 (Notes & Accessibility):** Ask the learner to save the explanation as a Smart Note with a custom title and increase text size to `115%` or test audio playback.
5. **Observation Log:** Moderator records time-on-task, whether completed independently (`Pass` / `Assisted` / `Blocked`), and any confusing UI labels or Tamil-English phrasing.

### 3.2 Task Completion & Confusion Log Template

| Participant ID | Device | Task 1 Status | Task 2 Status | Task 3 Status | Confusing UI Elements Observed | Suggested Fix |
|---|---|---|---|---|---|---|
| `P-01` *(pending)* | Laptop / Mobile | — | — | — | — | — |

### 3.3 Short Learner Feedback Questionnaire (1–5 Scale + Open Text)
1. How easy was it to understand the Tamil + English engineering explanation? *(1 = Very Difficult, 5 = Very Easy)*
2. Did the step-by-step cards and common-misunderstanding feedback help clarify the topic? *(1–5)*
3. Was navigation between AI Tutor, Quiz, Notes, and Progress clear on your screen? *(1–5)*
4. Did Accessibility controls (font size, high readability, speech, low-data mode) improve comfort? *(1–5 + voice quality note)*
5. What single technical term or interface button was hardest to understand? *(Open response)*
