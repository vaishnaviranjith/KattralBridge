# Final Software Engineering Review — KattralBridge

**Review Date:** 2026-12-11  
**Reviewer Role:** Senior Software Engineer / QA Lead / Accessibility & Security Auditor  
**Workspace:** `E:\KattralBridge`

---

## 1. Scope Reviewed

- **Frontend Architecture & UI:** `App.tsx`, `AppShell.tsx`, `Topbar.tsx`, `Sidebar.tsx`, `DashboardPage.tsx`, `TutorPage.tsx`, `ConceptsPage.tsx`, `NotesPage.tsx`, `QuizzesPage.tsx`, `QuizRunner.tsx`, `ProgressPage.tsx`, `AccessibilityPage.tsx`, `apiClient.ts`, `storage.ts`, CSS tokens/layout/components.
- **Backend Architecture & Security:** `main.py`, `routes.py`, `config.py`, `tutor.py`, `quiz.py`, `ai_provider.py`, `demo_catalog.py`, `tutor_service.py`, `quiz_service.py`.
- **Verification & Compliance:** Acceptance criteria vs implementation, error boundaries, secret handling, responsiveness, and accessibility.

---

## 2. Findings & Remediation Register

| Finding ID | Severity | Affected Component | Evidence | Recommended Fix | Fix Status |
|---|---|---|---|---|---|
| `ER-001` | **High** | `backend/app/services/ai_provider.py` (`GeminiAIProvider._call_gemini`, `OpenAICompatibleProvider._call_chat`) | Calling `resp.json()` outside a JSON decode guard meant an upstream HTTP 200 non-JSON/HTML proxy response would raise an unhandled exception (HTTP 500) instead of structured HTTP 502. | Wrap `resp.json()` in `try...except (ValueError, KeyError, IndexError, TypeError)` raising `ProviderResponseFormatError`, and add automated `pytest` coverage (`html_200_handler`). | **Fixed & Tested** |
| `ER-002` | **High** | `frontend/src/App.tsx`, `frontend/src/pages/TutorPage.tsx` | If the backend became unreachable or an upstream AI call returned `502/503/504` after page load, the topbar `StatusBadge` remained stale (`Demo Mode` / `Connected`) until the next 60s poll (or indefinitely in Low-Data mode). | Trigger immediate status transition to `temporarily_unavailable` on `502/503/504` errors in `TutorPage` and re-check `/api/health` on recovery. | **Fixed & Tested** |
| `ER-003` | **Medium** | `backend/app/services/demo_catalog.py`, `frontend/src/data/quizzes.ts`, `frontend/src/pages/QuizzesPage.tsx` | Only OS and DBMS had multiple controlled quiz items; CN, TOC, and AI/ML had 1 question each, and custom topic queries fell back to cross-subject questions before matching subject. | Expanded `CONTROLLED_QUIZ_BANK` / `CONTROLLED_QUIZZES` to at least 2 verified questions per core subject (`cn-tcp-2`, `toc-fa-2`, `aiml-gd-2`) and prioritized subject-level matching before mixed fallback. | **Fixed & Tested** |
| `ER-004` | **Medium** | `backend/app/main.py` | FastAPI responses did not include baseline hardening headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`). | Added HTTP middleware in `create_app()` setting defensive headers and asserted `x-content-type-options: nosniff` in `pytest`. | **Fixed & Tested** |
| `ER-005` | **Medium** | `frontend/src/components/AppShell.tsx`, `frontend/src/components/Topbar.tsx` | Mobile sidebar drawer did not close on `Escape` key or return focus to the menu toggle; topbar button label `"A11y"` was less clear to students than `"Accessibility"`. | Added `Escape` key close + focus return to `.kb-mobile-menu-btn` in `AppShell.tsx` and updated topbar label to `"Accessibility"`. | **Fixed & Tested** |
| `ER-006` | **Medium** | `frontend/index.html`, `frontend/public/kattralbridge-icon.svg`, `BrandLogo.tsx`, `DashboardPage.tsx` | Application lacked an SVG browser favicon matching the brand system, and Dashboard lacked the unified KattralBridge geometric bridge/book emblem. | Created unified geometric bridge + book SVG identity (`#0B4F3E`, `#F57C00`, `#F6EBD3`), added favicon `<link>`, and rendered `BrandLogo` consistently on Topbar and Dashboard. | **Fixed & Verified** |
| `ER-007` | **Low** | `docs/TEST_REPORT.md` & `README.md` | Needs explicit separation between mocked external AI calls (`httpx.MockTransport`), live local FastAPI/Vite execution in Demo Mode, and OS-dependent Tamil TTS voice availability. | Explicitly documented Demo Mode vs Mocked Live AI vs Unconfigured state across `TEST_REPORT.md`, `FINAL_ENGINEERING_REVIEW.md`, and `DEVPOST_FINAL_STORY.md`. | **Fixed & Documented** |
| `ER-008` | **Medium** | `frontend/src/styles/layout.css` & `ProgressPage.tsx` | Equal CSS specificity `(0, 1, 0)` between `.kb-btn { display: inline-flex }` (imported after `layout.css`) and `.kb-mobile-menu-btn { display: none }` caused the mobile menu and `Close Menu` buttons to render visibly at `1200x800` desktop width; `ProgressPage` rendered `"1 quizzes"`. | Scoped selectors to `.kb-topbar .kb-mobile-menu-btn` and `.kb-sidebar .kb-sidebar-close-btn` (`(0, 2, 0)` specificity) and fixed singular `"1 quiz"` inflection. | **Fixed & Re-verified** |

---

## 3. Architecture, Security & Accessibility Audit Summary

- **Secret Hygiene:** Zero API keys or tokens appear anywhere in `frontend/`, HTML, `localStorage`, or repository commits; backend reads `.env` exclusively server-side.
- **XSS / Safe Rendering:** All AI and Demo content renders via React JSX text nodes with zero `dangerouslySetInnerHTML`.
- **Honest Progress Math:** `calculateProgressMetrics()` derives totals dynamically from real stored quiz attempts and studied topics; empty states render clearly when zero records exist.
- **No Unnecessary Rewrites:** Modular frontend/backend separation and working features were preserved throughout remediation.
