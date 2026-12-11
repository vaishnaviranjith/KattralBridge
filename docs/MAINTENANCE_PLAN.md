# Software Maintenance Plan — KattralBridge

**Standard Alignment:** *SWEBOK v4.0a (Chapter 6: Software Maintenance)*  
**Workspace:** `E:\KattralBridge`

---

## 1. Maintenance Governance & Reality Note

KattralBridge is currently maintained as a student-friendly single-repository application without cloud telemetry or automated SaaS APM infrastructure. Therefore, all maintenance activities below rely on concrete local scripts, Git versioning, documented manual audits, and optional learner feedback—no external monitoring infrastructure is claimed as running automatically.

---

## 2. Priority Classification & SLA Targets

| Priority | Category Definition | Examples | Target Response |
|---|---|---|---|
| **Critical** | Security vulnerabilities, user data loss, or complete application startup failure | Secret exposure, XSS in explanation rendering, `localStorage` corruption losing notes, broken FastAPI startup | Fix immediately before any next build/demo |
| **High** | AI integration regressions, incorrect quiz grading, or broken core learning workflow | External LLM timeout crashes, wrong `correct_index` on a quiz question, Progress metrics out of sync | Fix within current sprint / patch release |
| **Medium** | Accessibility regressions, mobile/tablet layout overlaps, or browser quirks | Focus ring missing, header overlap on 375px viewport, Edge vs Chrome Web Speech detection edge cases | Fix in next scheduled point release |
| **Low** | Visual polish, additional starter engineering subjects, or optional study conveniences | Adding Computer Architecture starter cards, exporting notes to Markdown | Backlog prioritized after learner feedback |

---

## 3. Twelve Core Maintenance Practices

1. **Regular Dependency Updates:** Review `frontend/package.json` (`npm outdated`) and `backend/requirements.txt` (`pip list --outdated`), testing upgrades inside isolated feature branches before merging.
2. **Security & Secret Management:** Keep `.env` untracked via `.gitignore`, rotate user API keys immediately if exposed locally, maintain `add_security_headers` HTTP middleware in `backend/app/main.py`, and avoid `dangerouslySetInnerHTML`.
3. **AI Provider Compatibility Monitoring:** Because external APIs (Gemini REST `/v1beta`, OpenAI-compatible `/chat/completions`) change model names and JSON schemas periodically, keep vendor logic isolated inside `backend/app/services/ai_provider.py` and verify Pydantic response validation whenever models update.
4. **API Error & Timeout Monitoring:** Review FastAPI console logs during sessions for repeated `502`/`504` responses, adjust `KATTRAL_API_TIMEOUT_SECONDS` when network latency shifts, and verify honest `temporarily_unavailable` UI transitions.
5. **Engineering Content Accuracy Review:** Periodically audit starter entries in `frontend/src/data/concepts.ts` and `backend/app/services/demo_catalog.py` against current Anna University / standard GATE engineering syllabi.
6. **Tamil-English Explanation Quality Evaluation:** Have bilingual peers check whether Tamil explanations avoid stiff literal translations while keeping core English technical terms (`Ready Queue`, `PCB`, `3NF`) accurate and readable.
7. **Quiz Correctness Validation:** Run automated validation ensuring every `QuizQuestionSchema` has `0 <= correct_index < len(options)`, clear domain reasoning, and an accurate `misconception_note`.
8. **Accessibility Regression Testing:** Re-check keyboard-only tab order, `Escape` drawer close behavior, `130%` text scaling, High Readability mode, Low-Data mode, and desktop/mobile reflow after every UI change.
9. **Browser Compatibility Checks:** Verify core workflow across Chromium (Edge/Chrome) and Firefox on Windows 11, including `window.speechSynthesis.getVoices()` behavior and `localStorage` quota handling.
10. **Backup & Recovery of User Data:** Remind learners that notes and progress reside in browser `localStorage` (`kattral_*`); future low-priority enhancement adds JSON export/import backup inside Smart Notes.
11. **Bug Tracking & Release Management:** Track bugs in `docs/FINAL_ENGINEERING_REVIEW.md` (or GitHub Issues once hosted) using reproducible steps, severity tags, and regression test additions in `test_api.py` / `kattralbridge.test.tsx`.
12. **Learner Feedback Collection:** Use the usability test & 5-question feedback protocol in `docs/TEST_PLAN.md` after student sessions to log confusing UI controls or phrasing gaps before prioritizing backlog updates.

---

## 4. Practical Maintenance Schedule

| Cadence | Required Activities |
|---|---|
| **Every Release / Commit** | Run `pytest -v`, `npm run build`, `npm test`, and quick smoke check of `Dashboard -> Tutor -> Quiz -> Progress`. |
| **Monthly** | Review outdated dependencies, inspect bug backlog, and check `.gitignore` / `.env.example` hygiene. |
| **Quarterly** | Run accessibility walkthrough (`130%` text scale, mobile `375px`, keyboard-only navigation) and review starter concept/quiz accuracy. |
| **When AI Providers Change** | Update model defaults in `config.py` / `.env.example` and verify `ai_provider.py` JSON parsing against provider specs. |
| **After Learner Feedback** | Record confusing UI/terminology items in the issue log and adjust Tamil-English phrasing or help text accordingly. |
