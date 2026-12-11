import { useEffect, useState, type FormEvent } from 'react';
import { Accessibility, AlertTriangle, CheckSquare, Loader2, Sparkles } from 'lucide-react';
import { ENGINEERING_SUBJECTS } from '../data/concepts';
import { useAccessibility } from '../features/accessibility/AccessibilityContext';
import { TutorExplanationView } from '../features/tutor/TutorExplanationView';
import { ApiClientError, requestTutorExplanation } from '../services/apiClient';
import type {
  HealthResponse,
  LanguageCode,
  PageId,
  TutorExplanationResponse,
} from '../types/learning';

interface TutorPageProps {
  health: HealthResponse;
  initialSubject: string;
  initialTopic: string;
  autoTriggerKey: number;
  onTopicStudied: (topic: string, subject: string) => void;
  onStartQuiz: (topicIdOrName: string, subject: string, topic: string) => void;
  onSaveAsNote: (explanation: TutorExplanationResponse) => boolean;
  onNavigate: (page: PageId) => void;
  onServiceStatusUpdate: (status: HealthResponse['ai_status'], message: string) => void;
  onRefreshHealth: () => void;
}

const MAX_CONTEXT_LEN = 2000;

export function TutorPage({
  health,
  initialSubject,
  initialTopic,
  autoTriggerKey,
  onTopicStudied,
  onStartQuiz,
  onSaveAsNote,
  onNavigate,
  onServiceStatusUpdate,
  onRefreshHealth,
}: TutorPageProps) {
  const { settings, setPreferredLanguage, announce } = useAccessibility();
  const [subject, setSubject] = useState(initialSubject || ENGINEERING_SUBJECTS[0]);
  const [topic, setTopic] = useState(initialTopic || '');
  const [context, setContext] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [explanation, setExplanation] = useState<TutorExplanationResponse | null>(null);
  const [noteSavedBanner, setNoteSavedBanner] = useState<string | null>(null);

  const runExplain = async (
    targetSubject: string,
    targetTopic: string,
    targetContext: string,
    targetLang: LanguageCode
  ) => {
    const cleanedTopic = targetTopic.trim();
    if (cleanedTopic.length < 2) {
      setErrorMsg('Please enter an engineering topic or concept (at least 2 characters).');
      return;
    }
    if (targetContext.length > MAX_CONTEXT_LEN) {
      setErrorMsg(`Extra paragraph or question must be ${MAX_CONTEXT_LEN} characters or fewer.`);
      return;
    }

    setErrorMsg(null);
    setNoteSavedBanner(null);
    setLoading(true);
    try {
      const res = await requestTutorExplanation({
        subject: targetSubject,
        topic: cleanedTopic,
        context: targetContext.trim(),
        language: targetLang,
      });
      setExplanation(res);
      onTopicStudied(res.topic, res.subject);
      onRefreshHealth();
      announce(`Explanation ready for ${res.topic}.`);
    } catch (err) {
      const msg =
        err instanceof ApiClientError || err instanceof Error
          ? err.message
          : 'Failed to generate explanation.';
      if (err instanceof ApiClientError && (err.status === 502 || err.status === 503 || err.status === 504)) {
        onServiceStatusUpdate('temporarily_unavailable', msg);
      }
      setErrorMsg(msg);
      announce(`Error: ${msg}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialSubject) setSubject(initialSubject);
    if (initialTopic) setTopic(initialTopic);
    if (autoTriggerKey > 0 && initialTopic.trim().length >= 2) {
      void runExplain(
        initialSubject || ENGINEERING_SUBJECTS[0],
        initialTopic,
        '',
        settings.preferredLanguage
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoTriggerKey]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void runExplain(subject, topic, context, settings.preferredLanguage);
  };

  const handleSave = (item: TutorExplanationResponse) => {
    const saved = onSaveAsNote(item);
    if (saved) {
      setNoteSavedBanner(`Saved "${item.topic}" to Smart Notes.`);
      announce(`Saved ${item.topic} to Smart Notes.`);
    }
  };

  return (
    <div className="kb-stack" style={{ gap: 'var(--kb-space-5)' }}>
      <header className="kb-page-header" style={{ marginBottom: 0 }}>
        <div>
          <span className="kb-pill-tag">Module 1 • AI Tutor</span>
          <h1 className="kb-page-title">Bilingual Engineering Concept Tutor</h1>
          <p className="kb-page-subtitle">
            Ask any engineering concept in English or Tamil + English to get an 8-part breakdown,
            practical example, common misunderstanding check, and matching practice quiz.
          </p>
        </div>
      </header>

      <div className="kb-workspace-split">
        <div className="kb-stack">
          {/* Tutor Input Form */}
          <form className="kb-card kb-card-accent" onSubmit={handleSubmit} noValidate>
            <div className="kb-grid-2">
              <div className="kb-form-group">
                <label className="kb-label" htmlFor="tutor-subject">
                  Engineering Subject
                </label>
                <select
                  id="tutor-subject"
                  className="kb-select"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                >
                  {ENGINEERING_SUBJECTS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                  <option value="General Engineering">General Engineering</option>
                </select>
              </div>

              <div className="kb-form-group">
                <label className="kb-label" htmlFor="tutor-language">
                  Explanation Language
                </label>
                <select
                  id="tutor-language"
                  className="kb-select"
                  value={settings.preferredLanguage}
                  onChange={(e) => setPreferredLanguage(e.target.value as LanguageCode)}
                >
                  <option value="tamil_english">Tamil + English (Recommended)</option>
                  <option value="tamil">Tamil (தமிழ்)</option>
                  <option value="english">English</option>
                </select>
              </div>
            </div>

            <div className="kb-form-group">
              <label className="kb-label" htmlFor="tutor-topic">
                Topic or Concept
              </label>
              <input
                id="tutor-topic"
                type="text"
                className="kb-input"
                placeholder="e.g., Process Scheduling, Database Normalization, TCP Handshake"
                value={topic}
                maxLength={200}
                onChange={(e) => {
                  setTopic(e.target.value);
                  if (errorMsg) setErrorMsg(null);
                }}
              />
              <div className="kb-chip-row" style={{ marginTop: '0.4rem' }}>
                <span className="kb-hint" style={{ alignSelf: 'center' }}>
                  Quick demo topics:
                </span>
                {[
                  { s: 'Operating Systems', t: 'Process Scheduling' },
                  { s: 'Database Management Systems', t: 'Database Normalization' },
                  { s: 'Computer Networks', t: 'TCP 3-Way Handshake' },
                ].map((sample) => (
                  <button
                    key={sample.t}
                    type="button"
                    className="kb-chip"
                    onClick={() => {
                      setSubject(sample.s);
                      setTopic(sample.t);
                      setErrorMsg(null);
                    }}
                  >
                    {sample.t}
                  </button>
                ))}
              </div>
            </div>

            <div className="kb-form-group">
              <label className="kb-label" htmlFor="tutor-context">
                Textbook Paragraph or Specific Doubt (Optional)
              </label>
              <textarea
                id="tutor-context"
                className="kb-textarea"
                placeholder="Paste a difficult textbook paragraph or describe what confuses you..."
                value={context}
                onChange={(e) => setContext(e.target.value)}
              />
              <span className="kb-hint">
                {context.length} / {MAX_CONTEXT_LEN} characters
              </span>
            </div>

            {errorMsg && (
              <div className="kb-alert kb-alert-error" role="alert">
                <AlertTriangle size={18} aria-hidden="true" style={{ flexShrink: 0 }} />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="kb-row-wrap" style={{ justifyContent: 'space-between' }}>
              <button type="submit" className="kb-btn kb-btn-primary" disabled={loading}>
                {loading ? (
                  <>
                    <Loader2 size={17} aria-hidden="true" />
                    <span>Generating Explanation...</span>
                  </>
                ) : (
                  <>
                    <Sparkles size={17} aria-hidden="true" />
                    <span>Explain Concept</span>
                  </>
                )}
              </button>

              <span className="kb-hint">
                Current AI Status: <strong>{health.ai_status.replace('_', ' ')}</strong>
              </span>
            </div>
          </form>

          {explanation && (
            <TutorExplanationView
              explanation={explanation}
              onStartQuiz={onStartQuiz}
              onSaveAsNote={handleSave}
              noteSavedBanner={noteSavedBanner}
            />
          )}
        </div>

        {/* Right Side Utility Cards inspired by reference UI */}
        <aside className="kb-stack" aria-label="Study companion actions">
          <section className="kb-card kb-card-accent">
            <h2 className="kb-card-title">
              <CheckSquare size={18} aria-hidden="true" style={{ color: 'var(--kb-orange-400)' }} />
              <span>Practice Quiz</span>
            </h2>
            <p className="kb-card-muted" style={{ marginBottom: '1rem' }}>
              Check what you understood immediately and see misconception-aware explanations for every
              option.
            </p>
            <button
              type="button"
              className="kb-btn kb-btn-primary"
              style={{ width: '100%' }}
              onClick={() =>
                onStartQuiz(
                  explanation?.related_quiz_topic_id ?? (topic.trim() || 'os-process-scheduling'),
                  explanation?.subject ?? subject,
                  explanation?.topic ?? (topic.trim() || 'Process Scheduling')
                )
              }
            >
              <span>Practice Quiz</span>
            </button>
          </section>

          <section className="kb-card">
            <h2 className="kb-card-title">
              <Accessibility size={18} aria-hidden="true" style={{ color: 'var(--kb-orange-400)' }} />
              <span>Accessible Learning</span>
            </h2>
            <p className="kb-card-muted" style={{ marginBottom: '0.85rem' }}>
              Text-to-Speech, {settings.textScale}% font scaling, High Readability, and Low-Data Mode
              are available anytime.
            </p>
            <button
              type="button"
              className="kb-btn kb-btn-secondary"
              style={{ width: '100%' }}
              onClick={() => onNavigate('accessibility')}
            >
              <span>Customize Accessibility</span>
            </button>
          </section>
        </aside>
      </div>
    </div>
  );
}
