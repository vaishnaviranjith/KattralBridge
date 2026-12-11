# Accessibility & Inclusive Design Documentation — KattralBridge

**Theme:** Ryze Hacks 2026 — Accessible Education  
**Workspace:** `E:\KattralBridge`

---

## 1. Accessibility Objectives

Engineering students learning on low-cost laptops, mobile phones, or in second-language settings often face visual clutter, dense fonts, mouse-only UIs, and heavy media payloads. KattralBridge embeds accessibility across layout, interaction, audio support, and bandwidth efficiency.

---

## 2. Implemented Accessibility Capabilities

1. **Keyboard Navigation & Focus Management**
   - Skip-to-main-content link (`#main-content`) visible on keyboard focus.
   - Logical DOM reading order and semantic landmarks (`<header>`, `<nav>`, `<main>`, `<section>`, `<aside>`).
   - High-visibility `#F57C00` (Orange) `3px` focus outline (`:focus-visible`) against `#0B4F3E` Deep Green surfaces.
2. **Colour Contrast & Brand System**
   - Deep Green `#0B4F3E` background paired with Cream `#F6EBD3` primary text provides strong contrast (>8.5:1 luminance ratio) for comfortable long reading.
   - Orange `#F57C00` highlights are paired with dark text (`#062B22`) on solid orange buttons/badges for readable contrast rather than white-on-orange glare.
   - Semantic status badges always pair colour with text labels and Lucide icons (never colour alone).
3. **Text Scaling & High Readability Mode**
   - Live text scaling options: `100%` (Default), `115%` (Comfortable), `130%` (Large).
   - High Readability Mode increases line-height (`1.75`), widens letter/paragraph spacing, enforces high-contrast subtle card borders, and softens decorative shadows.
4. **Reduced Motion Support**
   - Respects OS `@media (prefers-reduced-motion: reduce)` and provides an explicit in-app toggle that disables transitions and glow animations.
5. **Screen-Reader Status Announcements**
   - Polite `aria-live="polite"` status region announces view changes, quiz evaluation results, save confirmations, and error banners.
   - Form controls include explicit `<label htmlFor>`, `aria-describedby` hints, and `role="alert"` validation errors.
6. **Optional Text-to-Speech (Web Speech API)**
   - Play / Stop controls using `window.speechSynthesis`.
   - **Honest Tamil Voice Detection:** On mount/voice-change, KattralBridge checks `speechSynthesis.getVoices()` for `ta` / `ta-IN` voices vs `en` voices. If no Tamil system voice is installed in the user's OS/browser, the UI states that limitation clearly rather than pretending Tamil pronunciation is native.
7. **Low-Data Friendly Mode**
   - Avoids decorative images/heavy shadows, suppresses optional background health polling, keeps all UI icons inline SVG (Lucide), and relies on local starter datasets + lightweight JSON requests.

---

## 3. Honest Testing Scope & Boundaries

- KattralBridge is designed around WCAG 2.1 AA principles and tested via keyboard walkthroughs, DOM/label automated checks, and viewport checks.
- **Honest Disclosure:** Full third-party assistive technology certification (e.g., audited JAWS/NVDA/VoiceOver sign-off across all OS screen readers) has **not** been claimed without manual screen-reader lab testing.
