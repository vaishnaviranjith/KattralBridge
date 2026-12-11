import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../App';
import { CONTROLLED_QUIZZES } from '../data/quizzes';
import {
  createNote,
  deleteNote,
  filterNotes,
  loadNotes,
  updateNote,
} from '../features/notes/notesStorage';
import {
  calculateProgressMetrics,
  loadProgress,
  recordQuizAttempt,
  recordStudiedTopic,
} from '../features/progress/progressStorage';
import { evaluateQuestionLocally } from '../features/quizzes/quizLogic';

describe('Smart Notes Storage & Search CRUD', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('creates, updates, searches, persists, and deletes notes', () => {
    const empty = loadNotes();
    expect(empty.ok).toBe(true);
    expect(empty.data).toHaveLength(0);

    const created = createNote({
      title: 'Process Scheduling Notes',
      subject: 'Operating Systems',
      topic: 'Process Scheduling',
      language: 'tamil_english',
      aiSummary: 'Ready Queue manages processes waiting for CPU.',
      personalNotes: 'Remember Round Robin uses time quantum.',
    });
    expect(created.ok).toBe(true);
    expect(created.data).toHaveLength(1);

    const id = created.data![0].id;
    const updated = updateNote(id, { personalNotes: 'Updated: RR avoids starvation.' });
    expect(updated.ok).toBe(true);
    expect(loadNotes().data![0].personalNotes).toContain('avoids starvation');

    const matches = filterNotes(loadNotes().data!, 'starvation', 'Operating Systems');
    expect(matches).toHaveLength(1);
    expect(filterNotes(loadNotes().data!, 'starvation', 'Computer Networks')).toHaveLength(0);

    const afterDelete = deleteNote(id);
    expect(afterDelete.ok).toBe(true);
    expect(loadNotes().data).toHaveLength(0);
  });
});

describe('Quiz Logic & Honest Progress Calculations', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('evaluates answers deterministically and computes accurate metrics', () => {
    const emptyMetrics = calculateProgressMetrics(loadProgress().data!);
    expect(emptyMetrics.quizzesAttemptedCount).toBe(0);
    expect(emptyMetrics.overallAccuracyPercent).toBeNull();

    const q1 = CONTROLLED_QUIZZES[0];
    const rightEval = evaluateQuestionLocally(q1, q1.correct_index);
    expect(rightEval.is_correct).toBe(true);

    const wrongIndex = (q1.correct_index + 1) % q1.options.length;
    const wrongEval = evaluateQuestionLocally(q1, wrongIndex);
    expect(wrongEval.is_correct).toBe(false);
    expect(wrongEval.misconception_note).toBeTruthy();

    recordStudiedTopic('Process Scheduling', 'Operating Systems', 'tutor');
    recordQuizAttempt({
      topicId: q1.topic_id,
      topic: 'Process Scheduling',
      subject: 'Operating Systems',
      details: [
        {
          questionId: q1.id,
          prompt: q1.prompt,
          selectedOption: q1.options[q1.correct_index],
          correctOption: q1.options[q1.correct_index],
          isCorrect: true,
          explanation: q1.explanation,
        },
        {
          questionId: 'os-ps-2',
          prompt: 'Context switch question',
          selectedOption: 'DNS Cache',
          correctOption: 'PCB',
          isCorrect: false,
          explanation: 'Stored in PCB.',
        },
      ],
    });

    const afterMetrics = calculateProgressMetrics(loadProgress().data!);
    expect(afterMetrics.uniqueTopicsCount).toBe(1);
    expect(afterMetrics.quizzesAttemptedCount).toBe(1);
    expect(afterMetrics.totalCorrect).toBe(1);
    expect(afterMetrics.totalIncorrect).toBe(1);
    expect(afterMetrics.overallAccuracyPercent).toBe(50);
  });
});

describe('KattralBridge UI End-to-End Learning Flow & Accessibility', () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.removeAttribute('data-text-scale');
    document.documentElement.removeAttribute('data-high-readability');
    document.documentElement.removeAttribute('data-low-data');
  });

  it('runs core Tutor -> Quiz -> Progress -> Accessibility workflow', async () => {
    const mockFetch = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.endsWith('/api/health')) {
        return new Response(
          JSON.stringify({
            status: 'ok',
            ai_status: 'demo_mode',
            provider: 'none',
            model: 'prepared-demo-catalog',
            ai_configured: false,
            message: 'Running in Demo Mode.',
          }),
          { status: 200 }
        );
      }
      if (url.endsWith('/api/tutor/explain')) {
        return new Response(
          JSON.stringify({
            topic: 'Process Scheduling',
            subject: 'Operating Systems',
            language: 'tamil_english',
            mode: 'demo',
            mode_label: 'Demo Mode (Prepared Example — No Live AI Key Configured)',
            provider_used: 'prepared_demo_catalog',
            simple_definition: 'Process Scheduling picks which ready process runs on CPU next.',
            why_important: 'Keeps interactive programs responsive.',
            step_by_step: ['Step 1 Ready Queue', 'Step 2 Scheduler', 'Step 3 Context Switch'],
            practical_example: 'Round Robin works like a fair turn queue.',
            important_terms: [{ term: 'PCB', meaning: 'Stores process state.' }],
            common_misunderstanding: 'Preemptive vs Non-Preemptive differ on interruption.',
            short_recap: 'Fair CPU sharing.',
            suggested_practice_question: 'Which algorithm uses a time quantum?',
            verification_notice: 'Verify with syllabus.',
            related_quiz_topic_id: 'os-process-scheduling',
          }),
          { status: 200 }
        );
      }
      if (url.endsWith('/api/quiz/evaluate')) {
        return new Response(
          JSON.stringify({
            question_id: 'os-ps-1',
            is_correct: true,
            selected_index: 1,
            correct_index: 1,
            correct_option: 'Round Robin (RR)',
            feedback_title: 'Correct Answer!',
            explanation: 'Round Robin cycles using fixed time quantum.',
            misconception_note: 'FCFS runs until blocking.',
          }),
          { status: 200 }
        );
      }
      return new Response('{}', { status: 404 });
    });

    vi.stubGlobal('fetch', mockFetch);

    render(<App />);

    // Dashboard renders headline and honest Demo Mode badge (never AI Connected)
    expect(
      screen.getByRole('heading', {
        level: 1,
        name: /Understand Engineering\. Learn in Your Language\./i,
      })
    ).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByLabelText(/AI service status: Demo Mode/i)).toBeInTheDocument();
    });

    // Navigate to AI Tutor
    fireEvent.click(screen.getByRole('button', { name: /Open AI Tutor/i }));

    // Empty topic validation triggers error alert without calling explain
    const topicInput = screen.getByLabelText(/Topic or Concept/i);
    fireEvent.change(topicInput, { target: { value: '' } });
    fireEvent.click(screen.getByRole('button', { name: /Explain Concept/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/at least 2 characters/i);

    // Valid Process Scheduling submission shows all structured cards
    fireEvent.change(topicInput, { target: { value: 'Process Scheduling' } });
    fireEvent.click(screen.getByRole('button', { name: /Explain Concept/i }));
    expect(
      await screen.findByText(/Process Scheduling picks which ready process runs on CPU next\./i)
    ).toBeInTheDocument();

    // Save note from explanation
    fireEvent.click(screen.getByRole('button', { name: /Save as Smart Note/i }));
    expect(loadNotes().data).toHaveLength(1);

    // Launch Practice Quiz from explanation
    fireEvent.click(screen.getAllByRole('button', { name: /Practice Quiz/i })[0]);

    // Submitting without selection shows validation alert
    fireEvent.click(screen.getByRole('button', { name: /Submit Answer/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/Please select an answer/i);

    // Answer all 3 Process Scheduling questions and verify Progress updates
    for (let qIdx = 0; qIdx < 3; qIdx++) {
      const radios = screen.getAllByRole('radio');
      fireEvent.click(radios[1]);
      fireEvent.click(screen.getByRole('button', { name: /Submit Answer/i }));
      await screen.findByText(/Misconception check:/i);
      const nextBtn = screen.queryByRole('button', { name: /Next Question/i });
      if (nextBtn) {
        fireEvent.click(nextBtn);
      } else {
        fireEvent.click(screen.getByRole('button', { name: /Finish & Save Progress/i }));
      }
    }

    expect(await screen.findByText(/Score:/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /View Learning Progress/i }));
    expect(await screen.findByText(/Topic-Wise Quiz Performance/i)).toBeInTheDocument();
    expect(screen.getAllByText(/Process Scheduling/i).length).toBeGreaterThan(0);

    // Verify Accessibility Mode DOM attributes update cleanly
    fireEvent.click(screen.getByRole('button', { name: /Accessibility Mode/i }));
    fireEvent.click(screen.getByRole('button', { name: '130%' }));
    expect(document.documentElement.getAttribute('data-text-scale')).toBe('130');

    fireEvent.click(screen.getByLabelText(/High Readability Mode/i));
    expect(document.documentElement.getAttribute('data-high-readability')).toBe('true');

    fireEvent.click(screen.getByLabelText(/Enable Low-Data Mode/i));
    expect(document.documentElement.getAttribute('data-low-data')).toBe('true');

    vi.unstubAllGlobals();
  });

  it('validates oversized context and surfaces honest Backend Unavailable status on network failure', async () => {
    const mockOfflineFetch = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.endsWith('/api/health')) {
        return new Response(
          JSON.stringify({
            status: 'ok',
            ai_status: 'demo_mode',
            provider: 'none',
            model: 'prepared-demo-catalog',
            ai_configured: false,
            message: 'Demo Mode.',
          }),
          { status: 200 }
        );
      }
      throw new TypeError('Failed to fetch');
    });

    vi.stubGlobal('fetch', mockOfflineFetch);
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /Open AI Tutor/i }));

    // Oversized context blocked before network call
    fireEvent.change(screen.getByLabelText(/Textbook Paragraph or Specific Doubt/i), {
      target: { value: 'a'.repeat(2005) },
    });
    fireEvent.click(screen.getByRole('button', { name: /Explain Concept/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/2000 characters or fewer/i);

    // Valid length against offline backend updates status badge honestly to Backend Unavailable
    fireEvent.change(screen.getByLabelText(/Textbook Paragraph or Specific Doubt/i), {
      target: { value: '' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Explain Concept/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/Backend service is unreachable/i);
    expect(screen.getByLabelText(/AI service status: Backend Unavailable/i)).toBeInTheDocument();

    vi.unstubAllGlobals();
  });
});
