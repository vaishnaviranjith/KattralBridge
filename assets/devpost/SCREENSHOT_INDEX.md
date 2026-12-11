# Devpost Screenshot Index — KattralBridge

**Workspace:** `E:\KattralBridge\assets\devpost\`  
**Capture Method:** Real Google Chrome (`channel="chrome"`) driving live Vite (`http://localhost:5173`) + FastAPI (`http://127.0.0.1:8000`) application workflows after feature & persistence verification.  
**Aspect Ratio Policy:** Desktop screenshots captured at **`1200x800` (exact 3:2 ratio)**; mobile responsiveness captured at **`375x812`**; all images `< 250 KB` (well under Devpost's `5 MB` limit); zero DevTools, zero PII, zero API secrets, and zero fabricated metrics.

| Filename | Feature Demonstrated | Viewport Dimensions | Capture Status & Verification |
|---|---|---|---|
| `01-dashboard.png` | KattralBridge Dashboard, brand identity (`#0B4F3E`, `#F57C00`, `#F6EBD3`), empty honest starting counters, honest `Demo Mode` indicator | `1200 x 800` (3:2) | Captured & visually inspected (`localStorage` cleared prior to capture) |
| `02-ai-tutor-input.png` | AI Tutor form filled with `Operating Systems`, `Tamil + English`, `Process Scheduling`, and optional learner doubt | `1200 x 800` (3:2) | Captured & visually inspected |
| `03-tamil-english-explanation.png` | Live backend `POST /api/tutor/explain` response showing `Demo Mode (Prepared Example)` banner, Simple Definition & Importance in natural Tamil-English | `1200 x 800` (3:2) | Captured after HTTP `200 OK` response rendered |
| `04-engineering-concepts.png` | Engineering Concepts subject filter library with OS / Concepts breakdown and bilingual summary side panel | `1200 x 800` (3:2) | Captured & visually inspected |
| `05-smart-notes.png` | Saved AI Tutor note rendered under Smart Notes **after** `page.reload()` browser refresh, showing separated `TUTOR SUMMARY REFERENCE` vs personal study notes | `1200 x 800` (3:2) | Captured after saving note & reloading browser |
| `06-practice-quiz.png` | Controlled Practice Quiz (`Operating Systems — Process Scheduling`, Question 1 of 3) with answer choice selected | `1200 x 800` (3:2) | Captured & visually inspected |
| `07-quiz-feedback.png` | Deterministic quiz evaluation showing `Correct Answer!`, full concept explanation, and targeted `Misconception check` | `1200 x 800` (3:2) | Captured after real quiz answer submission |
| `08-learning-progress.png` | Honest Learning Progress dashboard after completing the 3-question quiz (`1 quiz • 2 correct / 1 incorrect`, `67%` Process Scheduling bar) | `1200 x 800` (3:2) | Captured after quiz completion (`67%` matches real 2/3 score) |
| `09-accessibility-settings.png` | Accessibility Mode showing live `115%` text scaling, High Readability Mode, Reduced Motion, Low-Data Friendly Mode, and Privacy notice | `1200 x 800` (3:2) | Captured with `115%` scale actively applied |
| `10-mobile-responsive.png` | Responsive mobile layout on Dashboard showing clean row-wrapped header, KattralBridge logo, `Demo Mode` pill, stacked hero CTA, and zero horizontal overflow | `375 x 812` | Captured & asserted `scrollWidth <= innerWidth` |
