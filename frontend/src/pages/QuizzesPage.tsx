import { useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { selectQuestionsForTopic } from '../data/quizzes';
import { QuizRunner } from '../features/quizzes/QuizRunner';
import { requestGeneratedQuiz } from '../services/apiClient';
import type { QuizAttemptAnswer, QuizQuestion } from '../types/learning';

interface QuizzesPageProps {
  selectedTopicIdOrName: string;
  selectedSubject: string;
  selectedTopicLabel: string;
  onSelectTopic: (topicIdOrName: string, subject: string, topicLabel: string) => void;
  onQuizCompleted: (payload: {
    topicId: string;
    topic: string;
    subject: string;
    details: QuizAttemptAnswer[];
  }) => void;
  onViewProgress: () => void;
}

const QUIZ_TOPIC_PRESETS = [
  { id: 'os-process-scheduling', label: 'Process Scheduling', subject: 'Operating Systems' },
  { id: 'dbms-normalization', label: 'Database Normalization', subject: 'Database Management Systems' },
  { id: 'cn-tcp-handshake', label: 'TCP 3-Way Handshake', subject: 'Computer Networks' },
  { id: 'toc-finite-automata', label: 'DFA vs NFA', subject: 'Theory of Computation' },
  { id: 'aiml-gradient-descent', label: 'Gradient Descent', subject: 'Artificial Intelligence and Machine Learning' },
  { id: 'all', label: 'Mixed Engineering Practice', subject: 'All Subjects' },
];

export function QuizzesPage({
  selectedTopicIdOrName,
  selectedSubject,
  selectedTopicLabel,
  onSelectTopic,
  onQuizCompleted,
  onViewProgress,
}: QuizzesPageProps) {
  const [questions, setQuestions] = useState<QuizQuestion[]>(() =>
    selectQuestionsForTopic(selectedTopicIdOrName, selectedSubject)
  );
  const [sourceNote, setSourceNote] = useState('Controlled Practice Bank (Verified Questions)');
  const [loadingBackendQuiz, setLoadingBackendQuiz] = useState(false);

  useEffect(() => {
    setQuestions(selectQuestionsForTopic(selectedTopicIdOrName, selectedSubject));
    setSourceNote('Controlled Practice Bank (Verified Questions)');
  }, [selectedTopicIdOrName, selectedSubject]);

  const handleLoadFromBackend = async () => {
    setLoadingBackendQuiz(true);
    try {
      const res = await requestGeneratedQuiz(selectedSubject, selectedTopicLabel, 3);
      if (Array.isArray(res.questions) && res.questions.length > 0) {
        setQuestions(res.questions);
        setSourceNote(res.source_label);
      }
    } catch {
      // Keep controlled local question set so learners never hit a dead quiz screen.
      setQuestions(selectQuestionsForTopic(selectedTopicIdOrName, selectedSubject));
      setSourceNote('Controlled Practice Bank (Verified Offline Fallback)');
    } finally {
      setLoadingBackendQuiz(false);
    }
  };

  return (
    <div className="kb-stack" style={{ gap: 'var(--kb-space-5)' }}>
      <header className="kb-page-header" style={{ marginBottom: 0 }}>
        <div>
          <span className="kb-pill-tag">Module 4 • Practice Quizzes</span>
          <h1 className="kb-page-title">Concept Practice & Misconception Feedback</h1>
          <p className="kb-page-subtitle">
            Test your understanding with Multiple Choice and True/False questions. Every submission
            explains both the right concept and the common mistake to avoid.
          </p>
        </div>

        <button
          type="button"
          className="kb-btn kb-btn-secondary"
          disabled={loadingBackendQuiz}
          onClick={handleLoadFromBackend}
        >
          <RefreshCw size={16} aria-hidden="true" />
          <span>{loadingBackendQuiz ? 'Loading...' : 'Sync Backend Quiz'}</span>
        </button>
      </header>

      <div className="kb-card">
        <div className="kb-row-wrap" style={{ justifyContent: 'space-between', marginBottom: '0.65rem' }}>
          <strong style={{ fontSize: 'var(--kb-text-sm)' }}>Choose Topic to Practise</strong>
          <span className="kb-hint">{sourceNote}</span>
        </div>

        <div className="kb-chip-row" role="group" aria-label="Quiz topics">
          {QUIZ_TOPIC_PRESETS.map((preset) => {
            const active =
              selectedTopicIdOrName.toLowerCase() === preset.id.toLowerCase() ||
              selectedTopicLabel.toLowerCase().includes(preset.label.toLowerCase());
            return (
              <button
                key={preset.id}
                type="button"
                className={`kb-chip ${active ? 'is-selected' : ''}`}
                onClick={() => onSelectTopic(preset.id, preset.subject, preset.label)}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </div>

      <QuizRunner
        key={`${selectedTopicIdOrName}-${questions.map((q) => q.id).join(',')}`}
        questions={questions}
        topicLabel={selectedTopicLabel}
        subjectLabel={selectedSubject}
        topicId={selectedTopicIdOrName}
        onQuizCompleted={onQuizCompleted}
        onViewProgress={onViewProgress}
      />
    </div>
  );
}
