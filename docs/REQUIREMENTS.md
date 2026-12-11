# Software Requirements Specification (SWEBOK-Aligned) — KattralBridge

**Document Version:** 1.0  
**Standard Alignment:** IEEE 830 / ISO/IEC/IEEE 29148 as organized in *SWEBOK v4.0a (Chapter 1: Software Requirements)*  
**Project:** KattralBridge — AI-Powered Engineering Learning Companion (`E:\KattralBridge`)

---

## 1. Purpose & Scope

KattralBridge helps undergraduate engineering students—especially those comfortable in **Tamil and English** and studying on modest hardware or constrained networks—understand dense engineering topics, practise them through structured quizzes, diagnose misconceptions, manage personal study notes, and adjust readability/accessibility settings.

Core educational loop:
`Input → Understand → Practise → Receive Feedback → Improve`

---

## 2. User Requirements (UR)

| ID | Description | Target Persona |
|---|---|---|
| UR-001 | Understand difficult engineering concepts using plain Tamil-English (`Tanglish` / natural Tamil + English technical terms) without losing domain accuracy. | Bilingual engineering student |
| UR-002 | Read structured breakdowns instead of an intimidating wall of text. | Student struggling with dense textbooks |
| UR-003 | Check understanding immediately after reading an explanation and learn *why* an answer is right or wrong. | Self-directed learner |
| UR-004 | Save, search, edit, and organize personal study notes alongside AI summaries. | Exam-prep student |
| UR-005 | Use the app comfortably via keyboard, scaled fonts, speech synthesis, or low-bandwidth devices. | Learner with accessibility or low-data needs |
| UR-006 | Know honestly when explanations come from a live AI service versus a prepared offline/demo example. | All users & hackathon judges |

---

## 3. Functional Requirements (FR)

| ID | Module | Requirement | Acceptance Criteria |
|---|---|---|---|
| FR-001 | AI Tutor | Accept engineering subject, topic/concept, optional context paragraph/question, and explanation language (`Tamil + English`, `English`, `Tamil`). | Submitting valid non-empty topic returns a structured explanation; empty input shows clear field validation without API call; >2000 chars rejected with character counter guidance. |
| FR-002 | AI Tutor | Return and render an 8-part structured explanation: (1) Simple definition, (2) Why important, (3) Step-by-step explanation, (4) Practical example, (5) Important technical terms, (6) Common misunderstanding, (7) Short recap, (8) Suggested practice question. | All 8 sections render distinctly in semantic landmarks/cards; unsafe HTML is not executed; schema-validated before rendering. |
| FR-003 | AI Tutor | Provide an honest fallback Demo/Offline mode when AI provider credentials are not configured, and distinct error state when upstream AI calls fail or time out. | Status indicator reflects actual backend state (`Connected`, `Not configured`, `Demo mode`, `Temporarily unavailable`); Demo responses display an explicit "Prepared Demo Explanation" banner. |
| FR-004 | Engineering Concepts | Browse starter engineering concepts filtered by subject (`Operating Systems`, `Database Management Systems`, `Computer Networks`, `Theory of Computation`, `Artificial Intelligence and Machine Learning`). | Selecting a subject/topic displays description, difficulty, key terms, explanation, related concepts, and quick links to open in AI Tutor or take a Practice Quiz. |
| FR-005 | Smart Notes | Create, view, edit, delete, search, and subject-filter personal study notes, including saving an AI Tutor explanation as a note with custom title and timestamp. | Saved notes clearly separate "AI Summary" from "Learner Notes", persist across browser refresh in `localStorage`, and surface errors honestly if storage fails. |
| FR-006 | Practice Quizzes | Deliver controlled topic-associated quizzes (Multiple Choice and True/False) with concept/difficulty tags, plus validated AI quiz generation when connected. | Clicking "Practice Quiz" from AI Tutor or Quizzes page loads relevant questions; prevents empty submission with helpful feedback. |
| FR-007 | Practice Quizzes | Evaluate submitted answers deterministically, show correctness, explain why the chosen answer is right/wrong, explain the correct concept, update score, and allow mistake review. | Incorrect answers trigger misconception-specific or concept-grounded explanation; final summary shows exact score and list of missed items. |
| FR-008 | Learning Progress | Track and display real stored activity: topics studied, quizzes attempted, correct/incorrect counts, topic-wise accuracy, saved notes count, and recent activity log. | Empty state renders when zero history exists; metrics strictly equal calculated sums from stored records; user can reset local data with confirmation. |
| FR-009 | Accessibility Mode | Provide live controls for text size scaling, high readability mode (extra line-height/letter-spacing/clear borders), reduced-motion toggle, low-data mode, and Web Speech API text-to-speech (Play/Stop) with detected voice language disclosure. | Changes apply immediately across pages and persist locally; TTS detects available Tamil/English voices and clearly warns when a Tamil system voice is unavailable. |
| FR-010 | Navigation & Dashboard | Provide Dashboard overview (welcome, primary AI Tutor CTA, recently studied, continue learning, quiz snapshot, quick nav) and persistent Sidebar + Topbar navigation across all 7 views. | Zero dead buttons or broken routes; desktop sidebar collapses smoothly to tablet/mobile navigation without horizontal overflow. |

---

## 4. Non-Functional Requirements (NFR)

| ID | Category | Requirement | Verification Method |
|---|---|---|---|
| NFR-001 | Accessibility | Full keyboard navigation (`Tab`, `Enter`, `Space`, skip-to-content link), visible focus rings (`#F57C00`), semantic landmarks (`header`, `nav`, `main`), ARIA live regions (`aria-live="polite"`), and WCAG-conscious colour contrast between Cream `#F6EBD3` and Deep Green `#0B4F3E`. | Keyboard walkthrough + DOM label/focus audit + contrast review |
| NFR-002 | Performance & Hardware | Runs smoothly on Windows 11 with ~8 GB RAM and no dedicated GPU; lightweight bundle without local LLM weights; Low-Data mode minimizes network requests and decorative assets. | Dependency audit, Vite build size check, runtime test without GPU |
| NFR-003 | Security & Privacy | API credentials live exclusively in backend environment variables; never exposed in JS bundles, HTML, `localStorage`, or logs; no personal college credentials or PII requested; AI output rendered as plain text (no `dangerouslySetInnerHTML`). | Code inspection, `.env.example` check, backend config tests |
| NFR-004 | Reliability & Validation | Backend enforces Pydantic request/response schemas, character limits, and request timeouts; malformed AI JSON triggers validation failure recovery rather than UI crashes. | Backend `pytest` boundary & malformed-payload unit tests |
| NFR-005 | Responsiveness | Usable across desktop (>=1024px), tablet (768px), and mobile (375px) viewports with >=44px touch targets and zero horizontal overflow for standard content. | Responsive viewport browser/headless verification |
| NFR-006 | Maintainability | Modular separation of UI pages, feature hooks, storage/API services, backend routes, and AI provider adapters; documented per SWEBOK guidelines. | Architecture inspection & file organization review |

---

## 5. System Constraints, Assumptions & Risks

### Constraints
1. Strict root directory: `E:\KattralBridge` on Windows 11.
2. Exact brand visual palette: Deep Green `#0B4F3E` (~55%), Orange `#F57C00` (~35%), Cream `#F6EBD3` (~10%).
3. No paid external services or API keys assumed present at grading/demo time.

### Assumptions
1. Students use modern evergreen browsers (Chrome, Edge, Firefox) with `localStorage` enabled.
2. Browser `window.speechSynthesis` availability and Tamil (`ta-IN`) voice packs vary by OS installation.

### Risks & Mitigations
| Risk | Impact | Mitigation |
|---|---|---|
| No AI API key configured during judging | Tutor could appear broken | Built-in structured Bilingual Demo Mode clearly labeled as a prepared offline example; zero fake "AI Active" badges. |
| External AI returns malformed JSON or times out | UI crash or hanging spinner | Strict Pydantic validation, 25s HTTP timeout, deterministic error mapping to `Temporarily unavailable` state. |
| Browser lacks a Tamil TTS voice | Tamil text read incorrectly or silently | Explicit runtime voice enumeration (`speechSynthesis.getVoices()`) with honest UI notice and English fallback option. |
| `localStorage` disabled or quota exceeded | Silent note/progress loss | Wrapped `try/catch` storage helpers returning `{ ok, error }` so UI shows truthful failure alerts. |

---

## 6. Requirements Traceability Matrix (RTM)

| Req ID | Design Component | Implementation Target | Test Case ID(s) |
|---|---|---|---|
| FR-001, FR-002 | Tutor Request/Response Schema & 8-Card UI | `backend/app/schemas/tutor.py`, `backend/app/services/tutor_service.py`, `frontend/src/features/tutor/` | `TC-BE-01..05`, `TC-FE-01`, `TC-E2E-01` |
| FR-003 | AI Provider Abstraction & Health Status | `backend/app/services/ai_provider.py`, `frontend/src/components/Topbar.tsx` | `TC-BE-06..08`, `TC-FE-02` |
| FR-004 | Static Curriculum Data & Concept Explorer | `frontend/src/data/concepts.ts`, `frontend/src/pages/ConceptsPage.tsx` | `TC-FE-03`, `TC-E2E-02` |
| FR-005 | Notes CRUD Service & Notes Page | `frontend/src/utils/storage.ts`, `frontend/src/features/notes/` | `TC-FE-04..06` |
| FR-006, FR-007 | Controlled Quiz Bank & Deterministic Evaluator | `backend/app/services/quiz_service.py`, `frontend/src/data/quizzes.ts`, `frontend/src/features/quizzes/` | `TC-BE-09..11`, `TC-FE-07..09`, `TC-E2E-03` |
| FR-008 | Progress Aggregator & Dashboard Stats | `frontend/src/features/progress/`, `frontend/src/pages/ProgressPage.tsx` | `TC-FE-10..11`, `TC-E2E-04` |
| FR-009, NFR-001 | Accessibility Context, CSS Tokens & Speech Hook | `frontend/src/styles/tokens.css`, `frontend/src/features/accessibility/`, `frontend/src/hooks/useSpeechSynthesis.ts` | `TC-FE-12..14`, `TC-A11Y-01..05` |
| NFR-003 | Backend-Only Env Config & `.gitignore` | `backend/app/core/config.py`, `.env.example`, `.gitignore` | `TC-SEC-01..02` |
| NFR-005 | Responsive Grid & Mobile Drawer | `frontend/src/styles/layout.css`, `frontend/src/components/AppShell.tsx` | `TC-UI-01..03` |
