# Software Test Report — KattralBridge

**Execution Date:** 2026-12-11  
**Environment:** Windows 11 • Node `v24.15.0` • npm `11.12.1` • Python `3.14.3`  
**Workspace:** `E:\KattralBridge`

---

## 1. Execution Summary (Verified After Final Source Edit)

| Suite | Command | Result | Duration |
|---|---|---|---|
| Backend Unit & Integration (`pytest`) | `E:\KattralBridge\backend\.venv\Scripts\pytest.exe -v` | **7 / 7 PASSED** (1 Starlette `httpx2` deprecation warning) | 2.66s |
| Frontend TypeScript + Production Build | `npm run build` (`tsc -b && vite build`) | **PASSED** (`dist/assets/index-WHcLynQ7.js` 236.31 kB, CSS 13.51 kB) | 5.41s |
| Frontend Unit & UI Flow (`vitest`) | `npm test` (`vitest run`) | **4 / 4 PASSED** (1 test file) | 3.47s (tests) / 9.87s (total) |
| Live Vite Dev Proxy Integration | `Invoke-RestMethod` against `http://127.0.0.1:5173/api/*` + FastAPI `:8000` | **PASSED** (`HEALTH=demo_mode MODE=demo STEPS=4 QUIZ=3 EVAL_CORRECT=True`) | <1s |
| Browser End-to-End QA (Desktop + Mobile) | Live Chrome Playwright captures & QA across `1200x800`, `1280x720`, `375x812` | **PASSED after CSS specificity fix (`ER-008`)** (`0` console errors, `0` HTTP 4xx/5xx failures) | Verified 2026-12-11 |

---

## 2. Detailed Test Case Log

| Test ID | Req ID | Test Steps | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|
| `TC-BE-01` | FR-003 | `GET /api/health` with `ai_provider="none"` | `ai_status="demo_mode"`, `ai_configured=false` | Returned `200 OK`, `"demo_mode"`, `"ai_configured": false` | **PASSED** |
| `TC-BE-02` | FR-003 | `GET /api/health` with `ai_provider="gemini"` and placeholder key | `ai_status="not_configured"`, secret absent | Returned `"not_configured"`, `"ai_configured": false` | **PASSED** |
| `TC-BE-03` | NFR-003 | `GET /api/health` with test API key configured | `ai_status="connected"`, API key string never appears in response | Returned `"connected"`, test key absent from HTTP body | **PASSED** |
| `TC-BE-04` | FR-001 | `POST /api/tutor/explain` with whitespace topic, 2005-char context, invalid language | HTTP `422` validation errors for each | All 3 invalid payloads rejected with `422` | **PASSED** |
| `TC-BE-05` | FR-001, FR-002 | `POST /api/tutor/explain` with `"Process Scheduling"` in `tamil_english`, `tamil`, `english` | `200 OK`, `mode="demo"`, all 8 sections & quiz link populated | Verified across all 3 languages | **PASSED** |
| `TC-BE-06` | FR-003, NFR-004 | Mock external Gemini API: valid JSON, `TimeoutException`, malformed non-JSON | `200 live_ai`, `504` timeout, `502` format error; no secret leak | Verified via `httpx.MockTransport` without secret leakage | **PASSED** |
| `TC-BE-07` | FR-006, FR-007 | `POST /api/quiz/generate` & `POST /api/quiz/evaluate` (correct, wrong, out-of-bounds) | Deterministic grading + misconception note + `422` on OOB index | All assertions passed | **PASSED** |
| `TC-FE-01` | FR-005 | Create, edit, filter, search, reload-read, and delete Smart Notes | Full persistence in `localStorage` & accurate filtering | `Smart Notes Storage & Search CRUD` passed | **PASSED** |
| `TC-FE-02` | FR-007, FR-008 | Empty state -> deterministic quiz eval -> record attempt -> calculate metrics | Accurate 0->1 attempts & 50% (1/2) math | `Quiz Logic & Honest Progress Calculations` passed | **PASSED** |
| `TC-FE-03` | FR-001..09 | Full UI flow in Vitest jsdom (`App`: Tutor -> Validation -> Notes -> Quiz -> Progress -> Accessibility) | End-to-end state updates + DOM `data-text-scale="130"`, `data-high-readability="true"`, `data-low-data="true"` | `runs core Tutor -> Quiz -> Progress -> Accessibility workflow` passed | **PASSED** |
| `TC-E2E-01` | Core Demo | Live browser flow: Dashboard -> Process Scheduling (Tamil+Eng) -> Save Note -> Reload -> 3-Q Quiz -> Progress -> Concepts filter | Zero console/HTTP errors, note survives reload, Progress shows `67% (2/3)` | Observed live at `http://localhost:5173`; screenshot saved to `assets/kattralbridge-tutor-desktop.png` | **PASSED** |
| `TC-UI-01` | NFR-005 | Initial mobile check (`375x812`) uncovered topbar overlap at `A11y` button and drawer z-index occlusion | Zero overlap and clean drawer overlay | Failed initially -> fixed `layout.css` & `Sidebar.tsx` (`Close Menu` button + `z-index: 60`) -> re-verified **PASSED** at 100% & 130% scale | **PASSED (Retested)** |

---

## 3. Known Limitations & Unchecked Areas

1. **Live External AI Call with Real Paid Key:** Provider integration (`GeminiAIProvider` / `OpenAICompatibleProvider`) was verified using `httpx.MockTransport` tests, not against a live external paid/free key in this environment (since no API credentials are stored).
2. **OS Screen Reader Audit:** Semantic landmarks, ARIA live regions, labels, and keyboard focus styling are implemented, but full certification with physical NVDA/JAWS/VoiceOver screen-reader sessions has not yet been performed.
3. **Browser Tamil TTS Voice Dependency:** Web Speech API Tamil reading depends on whether the user's OS has an installed `ta-IN` voice pack; KattralBridge detects and discloses missing Tamil voices honestly in UI rather than failing silently.
4. **Student Usability Study:** Evaluation protocol and questionnaire exist in `docs/TEST_PLAN.md`; real student field trials are pending post-hackathon testing.
