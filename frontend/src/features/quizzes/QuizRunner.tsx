import { useState } from 'react';
import { AlertCircle, ArrowRight, CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import { evaluateQuizAnswer } from '../../services/apiClient';
import type {
  QuizAttemptAnswer,
  QuizEvaluateResponse,
  QuizQuestion,
} from '../../types/learning';
import { buildAttemptAnswerRecord, evaluateQuestionLocally } from './quizLogic';

interface QuizRunnerProps {
  questions: QuizQuestion[];
  topicLabel: string;
  subjectLabel: string;
  topicId: string;
  onQuizCompleted: (payload: {
    topicId: string;
    topic: string;
    subject: string;
    details: QuizAttemptAnswer[];
  }) => void;
  onViewProgress: () => void;
}

export function QuizRunner({
  questions,
  topicLabel,
  subjectLabel,
  topicId,
  onQuizCompleted,
  onViewProgress,
}: QuizRunnerProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<QuizEvaluateResponse | null>(null);
  const [answers, setAnswers] = useState<QuizAttemptAnswer[]>([]);
  const [finished, setFinished] = useState(false);

  if (questions.length === 0) {
    return (
      <div className="kb-card">
        <p className="kb-card-muted">No questions are available for this selection.</p>
      </div>
    );
  }

  const currentQuestion = questions[currentIndex];
  const progressPercent = Math.round(((currentIndex + (feedback ? 1 : 0)) / questions.length) * 100);

  const handleSubmitAnswer = async () => {
    if (selectedIndex === null) {
      setValidationError('Please select an answer option before submitting.');
      return;
    }

    setValidationError(null);
    setSubmitting(true);
    try {
      let evaluation: QuizEvaluateResponse;
      try {
        evaluation = await evaluateQuizAnswer(currentQuestion, selectedIndex);
      } catch {
        // Controlled questions include authoritative answer data so offline practice still evaluates accurately.
        evaluation = evaluateQuestionLocally(currentQuestion, selectedIndex);
      }

      setFeedback(evaluation);
      const record = buildAttemptAnswerRecord(currentQuestion, selectedIndex, evaluation);
      setAnswers((prev) => [...prev, record]);
    } finally {
      setSubmitting(false);
    }
  };

  const handleNext = () => {
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex((i) => i + 1);
      setSelectedIndex(null);
      setFeedback(null);
      setValidationError(null);
    } else {
      setFinished(true);
      onQuizCompleted({
        topicId,
        topic: topicLabel,
        subject: subjectLabel,
        details: answers,
      });
    }
  };

  const handleRestart = () => {
    setCurrentIndex(0);
    setSelectedIndex(null);
    setValidationError(null);
    setFeedback(null);
    setAnswers([]);
    setFinished(false);
  };

  if (finished) {
    const correctCount = answers.filter((a) => a.isCorrect).length;
    const incorrectItems = answers.filter((a) => !a.isCorrect);
    const pct = Math.round((correctCount / answers.length) * 100);

    return (
      <section className="kb-card kb-card-accent" aria-label="Quiz completion summary">
        <span className="kb-pill-tag">Quiz Completed</span>
        <h2 className="kb-card-title" style={{ marginTop: '0.6rem', fontSize: 'var(--kb-text-xl)' }}>
          Score: {correctCount} / {answers.length} ({pct}%)
        </h2>
        <p className="kb-card-muted" style={{ marginBottom: '1rem' }}>
          Your attempt for <strong>{topicLabel}</strong> ({subjectLabel}) has been saved to Learning
          Progress.
        </p>

        <div className="kb-progress-track" style={{ marginBottom: '1.25rem' }}>
          <div className="kb-progress-fill" style={{ width: `${pct}%` }} />
        </div>

        {incorrectItems.length > 0 ? (
          <div className="kb-stack" style={{ marginBottom: '1.25rem' }}>
            <h3 style={{ margin: 0, color: 'var(--kb-orange-400)', fontSize: 'var(--kb-text-base)' }}>
              Review Mistakes ({incorrectItems.length})
            </h3>
            {incorrectItems.map((item) => (
              <div key={item.questionId} className="kb-step-card">
                <strong style={{ display: 'block', marginBottom: '0.35rem' }}>{item.prompt}</strong>
                <p style={{ margin: '0.2rem 0', color: 'var(--kb-error-text)', fontSize: 'var(--kb-text-sm)' }}>
                  Your answer: {item.selectedOption}
                </p>
                <p style={{ margin: '0.2rem 0', color: 'var(--kb-success-text)', fontSize: 'var(--kb-text-sm)' }}>
                  Correct answer: {item.correctOption}
                </p>
                <p style={{ margin: '0.35rem 0 0', fontSize: 'var(--kb-text-sm)' }}>
                  {item.explanation}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <div className="kb-alert kb-alert-success">
            <CheckCircle2 size={18} aria-hidden="true" />
            <span>Excellent! You answered every question in this practice set correctly.</span>
          </div>
        )}

        <div className="kb-row-wrap">
          <button type="button" className="kb-btn kb-btn-primary" onClick={onViewProgress}>
            <span>View Learning Progress</span>
            <ArrowRight size={16} aria-hidden="true" />
          </button>
          <button type="button" className="kb-btn kb-btn-secondary" onClick={handleRestart}>
            <RotateCcw size={16} aria-hidden="true" />
            <span>Retake Quiz</span>
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="kb-card kb-card-accent" aria-label="Active practice question">
      <div className="kb-row-wrap" style={{ justifyContent: 'space-between', marginBottom: '0.75rem' }}>
        <div className="kb-row-wrap">
          <span className="kb-pill-tag">{currentQuestion.subject}</span>
          <span className="kb-hint">
            Question {currentIndex + 1} of {questions.length} • {currentQuestion.difficulty} •{' '}
            {currentQuestion.type === 'true_false' ? 'True / False' : 'Multiple Choice'}
          </span>
        </div>
        <span className="kb-hint" style={{ fontWeight: 700, color: 'var(--kb-orange-400)' }}>
          {progressPercent}%
        </span>
      </div>

      <div className="kb-progress-track" style={{ marginBottom: '1.25rem' }}>
        <div className="kb-progress-fill" style={{ width: `${progressPercent}%` }} />
      </div>

      <h2 style={{ margin: '0 0 1rem', fontSize: 'var(--kb-text-lg)', lineHeight: 1.4 }}>
        {currentQuestion.prompt}
      </h2>

      {validationError && (
        <div className="kb-alert kb-alert-error" role="alert">
          <AlertCircle size={18} aria-hidden="true" />
          <span>{validationError}</span>
        </div>
      )}

      <div className="kb-stack" role="radiogroup" aria-label="Answer choices">
        {currentQuestion.options.map((optionText, idx) => {
          const isSelected = selectedIndex === idx;
          let extraClass = isSelected ? 'is-selected' : '';
          if (feedback) {
            if (idx === feedback.correct_index) {
              extraClass = 'is-correct';
            } else if (isSelected && !feedback.is_correct) {
              extraClass = 'is-wrong';
            }
          }

          return (
            <button
              key={idx}
              type="button"
              role="radio"
              aria-checked={isSelected}
              disabled={Boolean(feedback)}
              className={`kb-quiz-option ${extraClass}`}
              onClick={() => {
                setSelectedIndex(idx);
                setValidationError(null);
              }}
            >
              <strong style={{ color: 'var(--kb-orange-400)', minWidth: '1.5rem' }}>
                {String.fromCharCode(65 + idx)}.
              </strong>
              <span>{optionText}</span>
            </button>
          );
        })}
      </div>

      <div className="kb-row-wrap" style={{ marginTop: '1.25rem' }}>
        {!feedback ? (
          <button
            type="button"
            className="kb-btn kb-btn-primary"
            disabled={submitting}
            onClick={handleSubmitAnswer}
          >
            <span>{submitting ? 'Checking Answer...' : 'Submit Answer'}</span>
          </button>
        ) : (
          <button type="button" className="kb-btn kb-btn-primary" onClick={handleNext}>
            <span>
              {currentIndex + 1 < questions.length ? 'Next Question' : 'Finish & Save Progress'}
            </span>
            <ArrowRight size={16} aria-hidden="true" />
          </button>
        )}
      </div>

      {feedback && (
        <div
          className={`kb-alert ${feedback.is_correct ? 'kb-alert-success' : 'kb-alert-info'}`}
          role="status"
          style={{ marginTop: '1.25rem', marginBottom: 0 }}
        >
          {feedback.is_correct ? (
            <CheckCircle2 size={20} aria-hidden="true" style={{ flexShrink: 0 }} />
          ) : (
            <XCircle size={20} aria-hidden="true" style={{ flexShrink: 0 }} />
          )}
          <div>
            <strong style={{ display: 'block', marginBottom: '0.25rem' }}>
              {feedback.feedback_title} — Correct option: {feedback.correct_option}
            </strong>
            <p style={{ margin: '0 0 0.4rem' }}>{feedback.explanation}</p>
            <p style={{ margin: 0, fontSize: 'var(--kb-text-xs)' }}>
              <strong>Misconception check:</strong> {feedback.misconception_note}
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
