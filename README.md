# KattralBridge — AI-Powered Engineering Learning Companion

> **Understand Engineering. Learn in Your Language.**  
> *Making complex engineering concepts easier to understand, practise and remember.*  
> **Hackathon:** Ryze Hacks 2026 | **Primary Track:** Accessible Education | **Related Track:** AI in Education

---

## 1. Project Overview
**KattralBridge** is a full-stack educational web application built in `E:\KattralBridge` that transforms dense engineering concepts into structured **Tamil + English** explanations, pairs reading with deterministic concept quizzes and misconception feedback, stores learner study notes separately from AI summaries, and integrates practical accessibility controls for modest laptops and low-bandwidth environments.

---

## 2. Problem Statement
Many undergraduate engineering students understand logical problem solving well, yet struggle when textbooks and online notes rely exclusively on complicated English terminology and unguided walls of text. Students need a structured learning workflow that translates conceptual intuition into comfortable bilingual explanations without sacrificing essential engineering vocabulary.

---

## 3. Target Users
- Undergraduate engineering students across OS, DBMS, Computer Networks, Theory of Computation, and AI/ML.
- Learners most comfortable studying in **Tamil + English** (`Tanglish`) or **Tamil** while retaining key English technical terms.
- Students working on ~8 GB RAM laptops without dedicated GPUs, or mobile devices on constrained networks.
- Learners needing keyboard accessibility, scalable text, readable spacing, low-data efficiency, and browser audio playback.

---

## 4. Solution (`Input → Understand → Practise → Receive Feedback → Improve`)
Rather than mimicking a generic open-ended chat box, KattralBridge enforces a five-stage study loop:
1. **Input:** Choose subject, topic, optional textbook doubt, and language (`Tamil + English`, `Tamil`, or `English`).
2. **Understand:** Receive an 8-part structured breakdown (Definition, Why It Matters, Step-by-Step Cards, Practical Example, Key Terms, Common Misunderstanding, Short Recap, Practice Prompt).
3. **Practise:** Launch topic-matched Multiple Choice and True/False quizzes directly from the explanation.
4. **Receive Feedback:** Deterministic grading highlights both why the right answer works and the common misconception behind wrong answers.
5. **Improve:** Save explanations alongside personal study notes and inspect honest locally tracked topic accuracy.

---

## 5. Main Features
- **Bilingual AI Tutor (`Module 1`):** Schema-validated 8-section structured tutoring with live AI integration (`Gemini` / `OpenAI-compatible`) OR an explicitly labeled prepared **Demo Mode** when no API key is set.
- **Engineering Concepts Library (`Module 2`):** Starter curriculum across Operating Systems, DBMS, Computer Networks, Theory of Computation, and AI & Machine Learning.
- **Smart Notes (`Module 3`):** Create, edit, search, filter by subject, and persist notes locally—visually separating Tutor summary references from the learner's personal notes.
- **Practice Quizzes (`Module 4`):** Controlled verified question bank + optional validated AI quiz generation, deterministic evaluation, score summary, and mistake review.
- **Learning Progress (`Module 5`):** Honest real-time aggregation of studied topics, quiz attempts, correct/incorrect counts, topic accuracy bars, and clear-data control.
- **Accessibility Mode (`Module 6`):** Keyboard navigation (`Skip to content`, `#F57C00` focus outlines), text scaling (`100%` / `115%` / `130%`), High Readability mode, Reduced Motion, Low-Data mode, ARIA status announcements, and Web Speech API TTS with transparent Tamil voice detection.

---

## 6. Technology Stack
- **Frontend:** React 18, TypeScript, Vite 5, Modular CSS Design Tokens (`#0B4F3E` Deep Green, `#F57C00` Orange, `#F6EBD3` Cream), `lucide-react` icons, Vitest + React Testing Library.
- **Backend:** Python 3.14, FastAPI, Pydantic v2, Uvicorn, `httpx`, `pytest`.
- **Persistence:** Browser `localStorage` (`kattral_notes_v1`, `kattral_progress_v1`, `kattral_accessibility_v1`) — zero account friction, zero database setup on Windows.

---

## 7. Architecture
KattralBridge uses a decoupled two-tier design:
- **Frontend SPA** renders accessible UI views, holds starter concepts/quizzes & local storage, and talks to FastAPI over JSON (`/api/*`).
- **FastAPI Backend** protects API secrets exclusively server-side, validates input length/language boundaries, calls external LLMs via a provider abstraction (`BaseAIProvider`), validates structured JSON responses, and serves honest `Demo Mode` examples when unconfigured.

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) and [docs/DATA_FLOW.md](docs/DATA_FLOW.md) for diagrams and API contracts.

---

## 8. Folder Structure

```text
E:\KattralBridge
├── assets/                  # Verified application screenshot(s)
├── backend/
│   ├── app/
│   │   ├── api/             # FastAPI router (/api/health, /api/tutor/explain, /api/quiz/*)
│   │   ├── core/            # Environment settings loader (server-only keys)
│   │   ├── schemas/         # Pydantic input/output validation schemas
│   │   ├── services/        # AI provider abstraction, demo catalog, tutor & quiz services
│   │   └── main.py          # App factory + CORS configuration
│   ├── tests/               # Pytest automated API & failure-mode tests
│   └── requirements.txt
├── docs/                    # SWEBOK-aligned SRS, Architecture, Data Flow, Test Plan & Report, Accessibility, Privacy, Demo Script
├── frontend/
│   ├── src/
│   │   ├── components/      # AppShell, Topbar, Sidebar, StatusBadge, SpeechControls
│   │   ├── data/            # Starter concepts & controlled quiz bank
│   │   ├── features/        # Accessibility context, Tutor cards, Quiz runner, Notes & Progress storage
│   │   ├── hooks/           # Web Speech synthesis hook with Tamil voice detection
│   │   ├── pages/           # All 7 workspace pages
│   │   ├── services/        # Timeout-guarded API client
│   │   ├── styles/          # Brand tokens, responsive grid/drawer layout, component styles
│   │   └── utils/           # Safe localStorage wrapper
│   ├── index.html
│   └── package.json
├── .env.example
├── .gitignore
├── PROJECT_STATUS.md
└── README.md
```

---

## 9. Installation Instructions for Windows 11

Open PowerShell in `E:\KattralBridge`:

```powershell
# 1. Setup Backend Python Virtual Environment
cd E:\KattralBridge\backend
python -m venv .venv
.\.venv\Scripts\pip.exe install -r requirements.txt

# 2. Install Frontend Node Dependencies
cd E:\KattralBridge\frontend
npm install
```

---

## 10. How to Run the Backend

```powershell
cd E:\KattralBridge\backend
.\.venv\Scripts\uvicorn.exe app.main:app --host 127.0.0.1 --port 8000 --reload
```
Backend API docs will be reachable at `http://127.0.0.1:8000/docs`.

---

## 11. How to Run the Frontend

In a second PowerShell terminal:

```powershell
cd E:\KattralBridge\frontend
npm run dev
```
Open **`http://localhost:5173`** in your browser. Vite proxies `/api/*` requests directly to port `8000`.

---

## 12. AI Configuration Instructions (Optional — Never Exposed to Browser)

KattralBridge works out of the box in **Demo Mode** without any API key. To enable live LLM responses:

1. Copy `.env.example` to `E:\KattralBridge\.env` (gitignored).
2. Choose either **Gemini** or an **OpenAI-compatible** provider:
   ```dotenv
   KATTRAL_AI_PROVIDER=gemini
   GEMINI_API_KEY=your_real_secret_key_here
   GEMINI_MODEL=gemini-2.5-flash
   ```
3. Restart the FastAPI backend. The topbar badge automatically reads `/api/health` and switches to `AI Connected` only when configured. **Never** place API keys inside `frontend/` source files or `.env` commits.

---

## 13. Demo / Offline Mode Explanation
When `KATTRAL_AI_PROVIDER=none` or an API key is missing/placeholder, the backend returns curated prepared bilingual explanations (covering *Process Scheduling*, *Database Normalization*, *TCP 3-Way Handshake*, *DFA vs NFA*, *Gradient Descent*, and an honest structured study template for custom queries). Every Demo explanation displays an explicit **Demo Mode (Prepared Example — No Live AI Key Configured)** banner—never pretending to come from a live LLM.

---

## 14. Testing Instructions

Run all automated tests cleanly on Windows PowerShell:

```powershell
# Backend unit & integration tests (7 tests verified passing)
cd E:\KattralBridge\backend
.\.venv\Scripts\pytest.exe -v

# Frontend production typecheck + bundle + unit/integration tests (3 tests verified passing)
cd E:\KattralBridge\frontend
npm run build
npm test
```

Full executed results are recorded in [docs/TEST_REPORT.md](docs/TEST_REPORT.md).

---

## 15. Accessibility Features
- Keyboard focus navigation with Skip-to-Main-Content link and `#F57C00` `3px` outlines.
- Deep Green (`#0B4F3E`) + Cream (`#F6EBD3`) high-contrast surfaces.
- Live Font Scaling (`100%`, `115%`, `130%`), High Readability Mode (`1.8x` line height), and Reduced Motion toggle.
- Low-Data Mode disabling decorative shadows/gradients and periodic background polling.
- Browser Web Speech API audio playback with explicit runtime Tamil (`ta-IN`) voice availability reporting.

See [docs/ACCESSIBILITY.md](docs/ACCESSIBILITY.md).

---

## 16. Privacy Considerations
- Zero account login, email, password, or college ID collection.
- Notes, quiz history, and accessibility settings remain strictly inside browser `localStorage` and can be erased anytime via **Clear Local Data**.
- AI Tutor text is transmitted only to the backend and configured AI provider; rendered as plain text (no `innerHTML`).

See [docs/PRIVACY.md](docs/PRIVACY.md).

---

## 17. Known Limitations
- Prepared Demo Mode includes detailed bilingual content for core starter topics and uses an honest structured framework for arbitrary out-of-bank topics until a live API key is configured.
- Tamil voice synthesis depends on operating-system TTS voices installed on the learner's device.
- Live external LLM responses were tested via HTTP transport mocks (`pytest`), pending real external key verification by the user if desired.
- Formal assistive-technology screen-reader user testing and real student usability trials (planned in `docs/TEST_PLAN.md`) remain to be conducted post-hackathon.

---

## 18. Credits & Tools Used
- **Engineering & Architecture:** SWEBOK v4.0a-informed modular specification, design, testing, and documentation workflows.
- **Libraries & Icons:** React, Vite, TypeScript, FastAPI, Pydantic, httpx, Vitest, pytest, Lucide React (`lucide-react`).
- **AI Assistance Disclosure:** Built with Antigravity AI coding & verification assistance strictly inside `E:\KattralBridge`, with all outputs reviewed, built, and test-verified locally.
