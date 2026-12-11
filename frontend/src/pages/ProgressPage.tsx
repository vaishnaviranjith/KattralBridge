import { useState } from 'react';
import { BarChart3, BookOpen, CheckSquare, NotebookPen, Trash2 } from 'lucide-react';
import { calculateProgressMetrics } from '../features/progress/progressStorage';
import type { LearningProgressData, PageId, SmartNote } from '../types/learning';

interface ProgressPageProps {
  progress: LearningProgressData;
  notes: SmartNote[];
  onNavigate: (page: PageId) => void;
  onClearAllData: () => void;
}

export function ProgressPage({
  progress,
  notes,
  onNavigate,
  onClearAllData,
}: ProgressPageProps) {
  const [confirmReset, setConfirmReset] = useState(false);
  const metrics = calculateProgressMetrics(progress);
  const hasActivity =
    metrics.uniqueTopicsCount > 0 || metrics.quizzesAttemptedCount > 0 || notes.length > 0;

  return (
    <div className="kb-stack" style={{ gap: 'var(--kb-space-5)' }}>
      <header className="kb-page-header" style={{ marginBottom: 0 }}>
        <div>
          <span className="kb-pill-tag">Module 5 • Learning Progress</span>
          <h1 className="kb-page-title">Honest Learning Progress</h1>
          <p className="kb-page-subtitle">
            Every figure below is computed directly from your locally stored study history, quiz
            submissions, and saved notes. No invented scores are ever shown.
          </p>
        </div>

        {hasActivity && (
          <div>
            {!confirmReset ? (
              <button
                type="button"
                className="kb-btn kb-btn-danger"
                onClick={() => setConfirmReset(true)}
              >
                <Trash2 size={16} aria-hidden="true" />
                <span>Clear Local Data</span>
              </button>
            ) : (
              <div className="kb-row-wrap">
                <button
                  type="button"
                  className="kb-btn kb-btn-danger"
                  onClick={() => {
                    onClearAllData();
                    setConfirmReset(false);
                  }}
                >
                  <span>Confirm Erase All</span>
                </button>
                <button
                  type="button"
                  className="kb-btn kb-btn-secondary"
                  onClick={() => setConfirmReset(false)}
                >
                  <span>Cancel</span>
                </button>
              </div>
            )}
          </div>
        )}
      </header>

      {!hasActivity ? (
        <section className="kb-card kb-card-accent">
          <h2 className="kb-card-title">No Learning History Recorded Yet</h2>
          <p className="kb-card-muted" style={{ marginBottom: '1rem' }}>
            Study a topic in AI Tutor, save a Smart Note, or complete a Practice Quiz to start
            building your personal progress dashboard.
          </p>
          <div className="kb-row-wrap">
            <button
              type="button"
              className="kb-btn kb-btn-primary"
              onClick={() => onNavigate('tutor')}
            >
              <span>Start in AI Tutor</span>
            </button>
            <button
              type="button"
              className="kb-btn kb-btn-secondary"
              onClick={() => onNavigate('quizzes')}
            >
              <span>Open Practice Quizzes</span>
            </button>
          </div>
        </section>
      ) : (
        <>
          <section className="kb-grid-3" aria-label="Calculated learning totals">
            <article className="kb-card">
              <h2 className="kb-card-title">
                <BookOpen size={18} aria-hidden="true" style={{ color: 'var(--kb-orange-400)' }} />
                <span>Topics Studied</span>
              </h2>
              <p style={{ margin: 0, fontSize: 'var(--kb-text-2xl)', fontWeight: 800 }}>
                {metrics.uniqueTopicsCount}
              </p>
              <p className="kb-card-muted">Unique topics opened across Tutor & Concepts</p>
            </article>

            <article className="kb-card">
              <h2 className="kb-card-title">
                <CheckSquare size={18} aria-hidden="true" style={{ color: 'var(--kb-orange-400)' }} />
                <span>Quiz Accuracy</span>
              </h2>
              <p style={{ margin: 0, fontSize: 'var(--kb-text-2xl)', fontWeight: 800 }}>
                {metrics.overallAccuracyPercent !== null ? `${metrics.overallAccuracyPercent}%` : '—'}
              </p>
              <p className="kb-card-muted">
                {metrics.quizzesAttemptedCount}{' '}
                {metrics.quizzesAttemptedCount === 1 ? 'quiz' : 'quizzes'} •{' '}
                {metrics.totalCorrect} correct / {metrics.totalIncorrect} incorrect
              </p>
            </article>

            <article className="kb-card">
              <h2 className="kb-card-title">
                <NotebookPen size={18} aria-hidden="true" style={{ color: 'var(--kb-orange-400)' }} />
                <span>Saved Notes</span>
              </h2>
              <p style={{ margin: 0, fontSize: 'var(--kb-text-2xl)', fontWeight: 800 }}>
                {notes.length}
              </p>
              <p className="kb-card-muted">Stored locally in your browser</p>
            </article>
          </section>

          {/* Topic-wise Performance */}
          <section className="kb-card">
            <h2 className="kb-card-title">
              <BarChart3 size={18} aria-hidden="true" style={{ color: 'var(--kb-orange-400)' }} />
              <span>Topic-Wise Quiz Performance</span>
            </h2>

            {metrics.topicBreakdown.length === 0 ? (
              <p className="kb-card-muted">
                Complete at least one quiz to view topic-by-topic accuracy bars.
              </p>
            ) : (
              <div className="kb-stack">
                {metrics.topicBreakdown.map((item) => (
                  <div key={`${item.subject}-${item.topic}`} className="kb-step-card">
                    <div className="kb-row-wrap" style={{ justifyContent: 'space-between', marginBottom: '0.45rem' }}>
                      <div>
                        <strong>{item.topic}</strong>
                        <span className="kb-hint" style={{ marginLeft: '0.5rem' }}>
                          ({item.subject})
                        </span>
                      </div>
                      <strong style={{ color: 'var(--kb-orange-400)' }}>
                        {item.accuracyPercent}% ({item.correct}/{item.total} across {item.attempts}{' '}
                        {item.attempts === 1 ? 'attempt' : 'attempts'})
                      </strong>
                    </div>
                    <div className="kb-progress-track">
                      <div
                        className="kb-progress-fill"
                        style={{ width: `${item.accuracyPercent}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Recent Activity Log */}
          <div className="kb-grid-2">
            <section className="kb-card">
              <h2 className="kb-card-title">Recent Quiz Attempts</h2>
              {progress.quizAttempts.length === 0 ? (
                <p className="kb-card-muted">No completed quizzes yet.</p>
              ) : (
                <div className="kb-stack">
                  {progress.quizAttempts.slice(0, 8).map((a) => (
                    <div key={a.id} className="kb-step-card">
                      <strong>{a.topic}</strong>
                      <p className="kb-card-muted">
                        Score: {a.correctCount}/{a.totalQuestions} •{' '}
                        {new Date(a.attemptedAt).toLocaleString()}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="kb-card">
              <h2 className="kb-card-title">Recently Studied Topics</h2>
              {progress.topicsStudied.length === 0 ? (
                <p className="kb-card-muted">No studied topics recorded yet.</p>
              ) : (
                <div className="kb-stack">
                  {progress.topicsStudied.slice(0, 8).map((t, idx) => (
                    <div key={`${t.topic}-${idx}`} className="kb-step-card">
                      <strong>{t.topic}</strong>
                      <p className="kb-card-muted">
                        {t.subject} • Via {t.source === 'tutor' ? 'AI Tutor' : 'Concepts Library'}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </>
      )}
    </div>
  );
}
