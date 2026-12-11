# KattralBridge — Three-Minute Judge Demo Script (Ryze Hacks 2026)

**Track:** Accessible Education (Related: AI in Education)  
**Target Duration:** 2 minutes 45 seconds (Max 3:00)  
**Workspace:** `E:\KattralBridge`

---

## Pre-Demo Checklist (30 Seconds Before Judging)
1. Terminal 1 (`E:\KattralBridge\backend`): `.venv\Scripts\uvicorn app.main:app --port 8000`
2. Terminal 2 (`E:\KattralBridge\frontend`): `npm run dev -- --port 5173`
3. Open `http://localhost:5173` in browser. Verify top-right status pill displays honestly (`Demo Mode` if no key, or `AI Connected` if `.env` is configured).

---

## Minute-by-Minute Walkthrough

### 0:00 – 0:30 | Problem & Identity (Dashboard)
- **Show:** KattralBridge Dashboard (`Deep Green #0B4F3E`, `Orange #F57C00`, `Cream #F6EBD3`).
- **Say:** *"Millions of engineering students understand logic well, yet struggle because textbooks are written in dense English terminology. KattralBridge is our Accessible Education companion: **Understand Engineering. Learn in Your Language.** It isn't a generic chatbot—it follows a structured loop: Input → Understand → Practise → Receive Feedback → Improve."*

### 0:30 – 1:25 | Core Demo — Bilingual AI Tutor (`Input → Understand`)
- **Action:** Click **Open AI Tutor** (or **Try Core Demo: Process Scheduling (Tamil + English)**). Ensure language selector is **Tamil + English**. Enter `Process Scheduling` under `Operating Systems` and click **Explain Concept**.
- **Show:**
  - Honest status banner (`Demo Mode — Prepared Example` or `Live AI`).
  - Simple bilingual definition keeping key English engineering terms (`Ready Queue`, `PCB`, `Context Switch`) explained in natural Tamil-English.
  - **Step-by-Step Concepts** cards, **Practical Example** (printer/ATM turn analogy), and **Common Misunderstanding** (Preemptive vs Non-Preemptive).
- **Say:** *"Notice we don't translate technical terms away awkwardly—we keep essential terms like Ready Queue and Context Switch in English while explaining them simply in Tamil and English."*

### 1:25 – 2:10 | Practise & Misconception Feedback (`Practise → Receive Feedback`)
- **Action:** Click **Save as Smart Note**, then click **Practice Quiz** directly from the Tutor page.
- **Action:** Deliberately select an incorrect option once (or submit Question 1) and click **Submit Answer**.
- **Show:** Immediate deterministic evaluation + explanation + **Misconception check** note. Complete the remaining questions and click **Finish & Save Progress**.

### 2:10 – 2:45 | Honest Progress, Notes & Accessibility (`Improve`)
- **Action:** Click **View Learning Progress**. Show real calculated accuracy bar (`Process Scheduling`), Topics Studied count, and Smart Notes count.
- **Action:** Click **Accessibility Mode**. Toggle **Text Size 130%**, **High Readability Mode**, **Low-Data Mode**, and point out the transparent **Text-to-Speech** voice detection banner (clearly stating when a native Tamil voice is/isn't installed on the OS). Resize window to show responsive mobile drawer stack.
- **Closing:** *"KattralBridge runs smoothly on low-cost laptops without a GPU, keeps student progress private locally, separates API keys safely on the backend, and turns dense engineering topics into accessible bilingual mastery."*
