# KattralBridge — Devpost Project Story (Ryze Hacks 2026)

## Inspiration
Many undergraduate engineering students understand core logic quickly when explained in everyday conversation, yet hit a wall when reading dense English-only textbooks and academic materials packed with unfamiliar jargon. Translating entire chapters word-for-word into formal literary Tamil often makes things even harder because exams and workplaces still use technical terms like *Ready Queue*, *Context Switch*, or *3NF*. We built **KattralBridge** to bridge that gap: **"Understand Engineering. Learn in Your Language."**

## What it does
KattralBridge is an **AI-Powered Engineering Learning Companion** built around a structured five-stage study loop—**Input → Understand → Practise → Receive Feedback → Improve**—rather than an open-ended generic chatbot:
- **Bilingual AI Tutor:** Accepts subject, topic, optional textbook doubt, and language (`Tamil + English`, `Tamil`, or `English`) to return a validated 8-part breakdown (Simple Definition, Why It Matters, Step-by-Step Concepts cards, Practical Example, Important Technical Terms, Common Misunderstanding, Short Recap, and Suggested Practice Prompt).
- **Engineering Concepts Explorer:** Curated starter topics across Operating Systems, Database Management Systems, Computer Networks, Theory of Computation, and AI & Machine Learning.
- **Practice Quizzes & Misconception Feedback:** Controlled Multiple Choice and True/False assessments (plus optional schema-validated live AI generation) that explain *why* an option is correct and highlight the common misconception behind wrong answers.
- **Smart Notes:** Save tutor summaries and personal notes locally (`localStorage`) with search, subject filters, and clear separation between Tutor references and learner edits.
- **Honest Learning Progress:** Displays real calculated metrics (topics studied, quizzes attempted, accuracy bars, saved notes count) with clear empty states and a local data reset option.
- **Accessibility Mode:** Keyboard navigation (`Skip to main content`, `Escape` drawer close, high-contrast `#F57C00` focus rings), `100% / 115% / 130%` text scaling, High Readability mode, Reduced Motion, Low-Data mode, and Web Speech API text-to-speech with transparent OS Tamil voice detection.

## How we built it
We designed a lightweight two-tier architecture tailored to modest 8 GB RAM Windows laptops without dedicated GPUs:
- **Frontend:** React 18, TypeScript, Vite 5, custom CSS design tokens preserving the exact brand palette (`#0B4F3E` Deep Green, `#F57C00` Orange, `#F6EBD3` Cream), `lucide-react` icons, and browser `localStorage` persistence.
- **Backend:** Python 3.14 FastAPI, Pydantic v2 schemas, Uvicorn, HTTP security header middleware, and a server-side `BaseAIProvider` abstraction supporting optional Gemini or OpenAI-compatible REST calls strictly via backend environment variables (`.env`), paired with an explicitly labelled prepared bilingual **Demo Mode** when no API key is configured.
- **Documentation & QA:** SWEBOK v4.0a-informed specifications (`REQUIREMENTS.md` with traceability matrix, `ARCHITECTURE.md`, `FINAL_ENGINEERING_REVIEW.md`, `TEST_PLAN.md`, `TEST_REPORT.md`, `MAINTENANCE_PLAN.md`, `PRIVACY.md`, `ACCESSIBILITY.md`).
- **Development Tools Used:** Built inside `E:\KattralBridge` using VS Code/PowerShell tooling and Antigravity AI coding & verification assistance, with all outputs reviewed, compiled, and executed locally.

## Challenges we ran into
- **Mobile Navigation & Text Scaling Overlap:** Testing at `375x812` alongside `130%` text scaling revealed topbar wrapping collisions and the open mobile sidebar overlapping under topbar elements. Refactoring flex wrapping rows, raising drawer z-index, adding an explicit `Close Menu` button, and wiring `Escape`-key focus return resolved this completely.
- **Honest Offline & Error State Handling:** Early checks showed upstream HTTP 200 non-JSON proxy payloads could trigger unhandled parse errors, and mid-session backend disconnects left the header badge stale. We wrapped JSON parsing inside provider adapters and synced Tutor network errors directly to `temporarily_unavailable` UI state.
- **Browser Speech Limitations for Tamil:** Not all desktop OS installations ship with native `ta-IN` system voices. Rather than faking audio readiness, we query `window.speechSynthesis.getVoices()` at runtime and surface an explicit limitation notice when a Tamil voice pack is missing.

## Accomplishments that we're proud of
- **Verified Full-Stack Reliability:** `7 / 7` backend `pytest` unit/integration tests pass (testing validation boundaries, secret non-exposure, deterministic quiz grading, and mocked timeout/malformed JSON recovery), `4 / 4` frontend `vitest` end-to-end UI tests pass, `tsc -b && vite build` compiles a compact `236.27 kB` JS bundle cleanly, and live Chrome QA confirmed zero console/network errors across desktop and mobile viewports.
- **Zero-Key Demo Honesty:** Judges can test the complete `Process Scheduling` Tamil-English flow from explanation to quiz feedback to progress persistence immediately without an API key, clearly marked as *Demo Mode* rather than pretending to hit a live model.
- **Inclusive Brand & Accessible UI:** Crisp Deep Green, Orange, and Cream hierarchy with accessible touch targets and zero reliance on decorative bloat.

## What we learned
- Designing around a strict `Input -> Understand -> Practise -> Receive Feedback -> Improve` flow makes AI tutoring far more effective for students than unguided chat boxes.
- Automated `pytest`/`vitest` checks alone do not catch mobile header occlusion at `130%` font scale—real browser viewport QA is essential for accessible software.
- Bilingual engineering learners benefit most when core technical English terms are kept intact and explained intuitively in Tamil-English rather than erased.

## What's next for KattralBridge
- **Post-Hackathon Usability Trials:** Execute the 15-minute student usability evaluation protocol and 5-item feedback questionnaire documented in `docs/TEST_PLAN.md` (we have avoided claiming any student outcomes until those real trials run).
- **Expanded Controlled Subjects & JSON Note Export:** Add Computer Organization & Architecture and Algorithms concept modules plus local JSON backup/import for Smart Notes.
- **Dedicated Screen Reader Audit:** Conduct hands-on NVDA and VoiceOver testing alongside ongoing dependency, security, and Tamil phrasing reviews under `docs/MAINTENANCE_PLAN.md`.
