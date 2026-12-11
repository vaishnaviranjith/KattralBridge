import {
  Accessibility,
  ArrowRight,
  BarChart3,
  BookOpen,
  CheckSquare,
  NotebookPen,
  Sparkles,
} from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { ENGINEERING_SUBJECTS } from '../data/concepts';
import { calculateProgressMetrics } from '../features/progress/progressStorage';
import type {
  EngineeringConcept,
  HealthResponse,
  LearningProgressData,
  PageId,
  SmartNote,
} from '../types/learning';

interface DashboardPageProps {
  health: HealthResponse;
  progress: LearningProgressData;
  notes: SmartNote[];
  concepts: EngineeringConcept[];
  onNavigate: (page: PageId) => void;
  onLaunchTutorTopic: (subject: string, topic: string, autoRun?: boolean) => void;
  onLaunchQuizTopic: (topicId: string, subject: string, topic: string) => void;
}

export function DashboardPage({
  health,
  progress,
  notes,
  concepts,
  onNavigate,
  onLaunchTutorTopic,
  onLaunchQuizTopic,
}: DashboardPageProps) {
  const metrics = calculateProgressMetrics(progress);
  const latestTopic = progress.topicsStudied[0] ?? null;
  const latestQuiz = progress.quizAttempts[0] ?? null;

  return (
    <div className="kb-stack" style={{ gap: 'var(--kb-space-5)' }}>
      {/* Hero Overview Card matching brand headline */}
      <section className="kb-card kb-card-accent">
        <div className="kb-row-wrap" style={{ gap: '0.85rem' }}>
          <BrandLogo size={42} />
          <span className="kb-pill-tag">Ryze Hacks 2026 • Accessible Education</span>
        </div>
        <h1 className="kb-page-title" style={{ marginTop: '0.85rem' }}>
          Understand Engineering. Learn in Your Language.
        </h1>
        <p className="kb-page-subtitle">
          Making complex engineering concepts easier to understand, practise and remember through
          structured Tamil-English explanations, misconception-aware quizzes, and accessible study
          controls.
        </p>

        <div className="kb-row-wrap" style={{ marginTop: '1.25rem' }}>
          <button
            type="button"
            className="kb-btn kb-btn-primary"
            onClick={() => onNavigate('tutor')}
          >
            <Sparkles size={17} aria-hidden="true" />
            <span>Open AI Tutor</span>
          </button>

          <button
            type="button"
            className="kb-btn kb-btn-secondary"
            onClick={() =>
              onLaunchTutorTopic('Operating Systems', 'Process Scheduling', true)
            }
          >
            <span>Try Core Demo: Process Scheduling (Tamil + English)</span>
            <ArrowRight size={16} aria-hidden="true" />
          </button>
        </div>

        <p className="kb-hint" style={{ margin: '0.85rem 0 0' }}>
          Service Status: <strong>{health.ai_status.replace('_', ' ')}</strong> — {health.message}
        </p>
      </section>

      {/* Core Loop Quick Stats (Strictly real stored numbers) */}
      <section aria-label="Learning activity snapshot" className="kb-grid-3">
        <article className="kb-card">
          <h2 className="kb-card-title">
            <BookOpen size={18} aria-hidden="true" style={{ color: 'var(--kb-orange-400)' }} />
            <span>Topics Studied</span>
          </h2>
          <p style={{ margin: '0.25rem 0', fontSize: 'var(--kb-text-2xl)', fontWeight: 800 }}>
            {metrics.uniqueTopicsCount}
          </p>
          <p className="kb-card-muted">
            {latestTopic
              ? `Latest: ${latestTopic.topic} (${latestTopic.subject})`
              : 'No topics studied yet — start with Process Scheduling.'}
          </p>
        </article>

        <article className="kb-card">
          <h2 className="kb-card-title">
            <CheckSquare size={18} aria-hidden="true" style={{ color: 'var(--kb-orange-400)' }} />
            <span>Quiz Activity</span>
          </h2>
          <p style={{ margin: '0.25rem 0', fontSize: 'var(--kb-text-2xl)', fontWeight: 800 }}>
            {metrics.quizzesAttemptedCount}
          </p>
          <p className="kb-card-muted">
            {metrics.overallAccuracyPercent !== null
              ? `Accuracy: ${metrics.overallAccuracyPercent}% (${metrics.totalCorrect}/${metrics.totalQuestionsAnswered} correct)`
              : 'Complete a practice quiz to track real understanding.'}
          </p>
        </article>

        <article className="kb-card">
          <h2 className="kb-card-title">
            <NotebookPen size={18} aria-hidden="true" style={{ color: 'var(--kb-orange-400)' }} />
            <span>Smart Notes</span>
          </h2>
          <p style={{ margin: '0.25rem 0', fontSize: 'var(--kb-text-2xl)', fontWeight: 800 }}>
            {notes.length}
          </p>
          <p className="kb-card-muted">
            {notes.length > 0
              ? `Last saved: ${notes[0].title}`
              : 'Save any AI Tutor explanation into editable study notes.'}
          </p>
        </article>
      </section>

      {/* Continue Learning + Engineering Subjects */}
      <div className="kb-grid-2">
        <section className="kb-card">
          <h2 className="kb-card-title">Continue Learning</h2>
          {latestTopic || latestQuiz ? (
            <div className="kb-stack">
              {latestTopic && (
                <div className="kb-step-card">
                  <span className="kb-step-num">Recently Studied</span>
                  <strong style={{ display: 'block', marginBottom: '0.35rem' }}>
                    {latestTopic.topic}
                  </strong>
                  <p className="kb-card-muted" style={{ marginBottom: '0.75rem' }}>
                    {latestTopic.subject}
                  </p>
                  <button
                    type="button"
                    className="kb-btn kb-btn-primary"
                    onClick={() => onLaunchTutorTopic(latestTopic.subject, latestTopic.topic, true)}
                  >
                    <span>Re-open in AI Tutor</span>
                  </button>
                </div>
              )}

              {latestQuiz && (
                <div className="kb-step-card">
                  <span className="kb-step-num">Latest Quiz</span>
                  <strong style={{ display: 'block', marginBottom: '0.25rem' }}>
                    {latestQuiz.topic} — {latestQuiz.correctCount}/{latestQuiz.totalQuestions} correct
                  </strong>
                  <button
                    type="button"
                    className="kb-btn kb-btn-secondary"
                    style={{ marginTop: '0.5rem' }}
                    onClick={() => onNavigate('progress')}
                  >
                    <BarChart3 size={16} aria-hidden="true" />
                    <span>Inspect Progress Breakdown</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="kb-stack">
              <p className="kb-card-muted">
                Begin your first learning loop: read a simple Tamil-English breakdown, then check your
                understanding with a 3-question quiz.
              </p>
              <div className="kb-row-wrap">
                <button
                  type="button"
                  className="kb-btn kb-btn-primary"
                  onClick={() =>
                    onLaunchQuizTopic(
                      'os-process-scheduling',
                      'Operating Systems',
                      'Process Scheduling'
                    )
                  }
                >
                  <CheckSquare size={16} aria-hidden="true" />
                  <span>Start Process Scheduling Quiz</span>
                </button>
                <button
                  type="button"
                  className="kb-btn kb-btn-secondary"
                  onClick={() => onNavigate('concepts')}
                >
                  <span>Browse {concepts.length} Starter Concepts</span>
                </button>
              </div>
            </div>
          )}
        </section>

        <section className="kb-card">
          <h2 className="kb-card-title">Engineering Subjects</h2>
          <p className="kb-card-muted" style={{ marginBottom: '0.85rem' }}>
            Pick a subject to jump directly into curated bilingual concepts or start practicing.
          </p>
          <div className="kb-chip-row" style={{ marginBottom: '1rem' }}>
            {ENGINEERING_SUBJECTS.map((subj) => {
              const firstConcept = concepts.find((c) => c.subject === subj);
              return (
                <button
                  key={subj}
                  type="button"
                  className="kb-chip"
                  onClick={() =>
                    onLaunchTutorTopic(subj, firstConcept?.topic ?? subj, true)
                  }
                >
                  {subj}
                </button>
              );
            })}
          </div>

          <div className="kb-row-wrap">
            <button
              type="button"
              className="kb-btn kb-btn-secondary"
              onClick={() => onNavigate('accessibility')}
            >
              <Accessibility size={16} aria-hidden="true" />
              <span>Accessibility & Speech Settings</span>
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
