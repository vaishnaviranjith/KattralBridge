import {
  AlertCircle,
  BookmarkPlus,
  CheckCircle2,
  CheckSquare,
  Lightbulb,
  ListOrdered,
  Sparkles,
} from 'lucide-react';
import { SpeechControls } from '../../components/SpeechControls';
import type { TutorExplanationResponse } from '../../types/learning';

interface TutorExplanationViewProps {
  explanation: TutorExplanationResponse;
  onStartQuiz: (topicIdOrName: string, subject: string, topic: string) => void;
  onSaveAsNote: (explanation: TutorExplanationResponse) => void;
  noteSavedBanner: string | null;
}

export function TutorExplanationView({
  explanation,
  onStartQuiz,
  onSaveAsNote,
  noteSavedBanner,
}: TutorExplanationViewProps) {
  const speechText = [
    explanation.topic,
    explanation.simple_definition,
    explanation.why_important,
    ...explanation.step_by_step,
    explanation.practical_example,
    explanation.short_recap,
  ].join('. ');

  return (
    <div className="kb-stack" aria-label="Structured concept explanation">
      {/* Honest Mode Banner */}
      <div
        className={`kb-alert ${explanation.mode === 'live_ai' ? 'kb-alert-success' : 'kb-alert-info'}`}
        role="status"
      >
        <Sparkles size={18} aria-hidden="true" style={{ flexShrink: 0, marginTop: '2px' }} />
        <div>
          <strong style={{ display: 'block' }}>{explanation.mode_label}</strong>
          <span>{explanation.verification_notice}</span>
        </div>
      </div>

      {noteSavedBanner && (
        <div className="kb-alert kb-alert-success" role="status">
          <CheckCircle2 size={18} aria-hidden="true" style={{ flexShrink: 0 }} />
          <span>{noteSavedBanner}</span>
        </div>
      )}

      {/* Main Definition & Importance Card */}
      <section className="kb-card kb-card-accent">
        <div className="kb-row-wrap" style={{ justifyContent: 'space-between', marginBottom: '0.75rem' }}>
          <div>
            <span className="kb-pill-tag">{explanation.subject}</span>
            <h2 className="kb-card-title" style={{ marginTop: '0.5rem', fontSize: 'var(--kb-text-xl)' }}>
              {explanation.topic}
            </h2>
          </div>

          <div className="kb-row-wrap">
            <button
              type="button"
              className="kb-btn kb-btn-secondary"
              onClick={() => onSaveAsNote(explanation)}
            >
              <BookmarkPlus size={16} aria-hidden="true" />
              <span>Save as Smart Note</span>
            </button>

            <button
              type="button"
              className="kb-btn kb-btn-primary"
              onClick={() =>
                onStartQuiz(
                  explanation.related_quiz_topic_id ?? explanation.topic,
                  explanation.subject,
                  explanation.topic
                )
              }
            >
              <CheckSquare size={16} aria-hidden="true" />
              <span>Practice Quiz</span>
            </button>
          </div>
        </div>

        <div className="kb-stack">
          <div>
            <h3 style={{ margin: '0 0 0.25rem', color: 'var(--kb-orange-400)', fontSize: 'var(--kb-text-sm)' }}>
              1. Simple Definition
            </h3>
            <p style={{ margin: 0 }}>{explanation.simple_definition}</p>
          </div>

          <div>
            <h3 style={{ margin: '0 0 0.25rem', color: 'var(--kb-orange-400)', fontSize: 'var(--kb-text-sm)' }}>
              2. Why This Concept Is Important
            </h3>
            <p style={{ margin: 0 }}>{explanation.why_important}</p>
          </div>
        </div>
      </section>

      {/* Speech Support Card */}
      <SpeechControls textToRead={speechText} language={explanation.language} />

      {/* 3. Step-by-Step Breakdown Cards (Matches reference image row) */}
      <section className="kb-card" aria-labelledby="kb-steps-heading">
        <h3 id="kb-steps-heading" className="kb-card-title">
          <ListOrdered size={18} aria-hidden="true" style={{ color: 'var(--kb-orange-400)' }} />
          <span>3. Step-by-Step Concepts</span>
        </h3>
        <div className="kb-steps-grid">
          {explanation.step_by_step.map((stepText, idx) => (
            <article key={idx} className="kb-step-card">
              <span className="kb-step-num">Step {idx + 1}</span>
              <p style={{ margin: 0, fontSize: 'var(--kb-text-sm)' }}>{stepText}</p>
            </article>
          ))}
        </div>
      </section>

      {/* 4 & 5: Practical Example & Important Terms */}
      <div className="kb-grid-2">
        <section className="kb-card">
          <h3 className="kb-card-title">
            <Lightbulb size={18} aria-hidden="true" style={{ color: 'var(--kb-orange-400)' }} />
            <span>4. Practical Example</span>
          </h3>
          <p style={{ margin: 0 }}>{explanation.practical_example}</p>
        </section>

        <section className="kb-card">
          <h3 className="kb-card-title">5. Important Technical Terms</h3>
          <ul style={{ margin: 0, paddingLeft: '1.1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {explanation.important_terms.map((item, idx) => (
              <li key={idx}>
                <strong style={{ color: 'var(--kb-orange-400)' }}>{item.term}:</strong> {item.meaning}
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* 6, 7, 8: Common Misunderstanding, Short Recap, Practice Prompt */}
      <section className="kb-card">
        <h3 className="kb-card-title">
          <AlertCircle size={18} aria-hidden="true" style={{ color: 'var(--kb-orange-400)' }} />
          <span>6. Common Misunderstanding</span>
        </h3>
        <p style={{ margin: 0 }}>{explanation.common_misunderstanding}</p>
      </section>

      <div className="kb-grid-2">
        <section className="kb-card">
          <h3 className="kb-card-title">7. Short Recap</h3>
          <p style={{ margin: 0 }}>{explanation.short_recap}</p>
        </section>

        <section className="kb-card kb-card-accent">
          <h3 className="kb-card-title">8. Suggested Practice Question</h3>
          <p style={{ margin: '0 0 0.75rem' }}>{explanation.suggested_practice_question}</p>
          <button
            type="button"
            className="kb-btn kb-btn-primary"
            onClick={() =>
              onStartQuiz(
                explanation.related_quiz_topic_id ?? explanation.topic,
                explanation.subject,
                explanation.topic
              )
            }
          >
            <CheckSquare size={16} aria-hidden="true" />
            <span>Take Practice Quiz Now</span>
          </button>
        </section>
      </div>
    </div>
  );
}
