import type {
  LearningProgressData,
  QuizAttemptAnswer,
  QuizAttemptRecord,
  StudiedTopicRecord,
} from '../../types/learning';
import { readStorageJson, STORAGE_KEYS, writeStorageJson, type StorageResult } from '../../utils/storage';

const EMPTY_PROGRESS: LearningProgressData = {
  topicsStudied: [],
  quizAttempts: [],
};

export function loadProgress(): StorageResult<LearningProgressData> {
  const res = readStorageJson<LearningProgressData>(STORAGE_KEYS.PROGRESS, EMPTY_PROGRESS);
  const raw = res.data ?? EMPTY_PROGRESS;
  return {
    ok: res.ok,
    error: res.error,
    data: {
      topicsStudied: Array.isArray(raw.topicsStudied) ? raw.topicsStudied : [],
      quizAttempts: Array.isArray(raw.quizAttempts) ? raw.quizAttempts : [],
    },
  };
}

export function recordStudiedTopic(
  topic: string,
  subject: string,
  source: 'tutor' | 'concepts'
): StorageResult<LearningProgressData> {
  const current = loadProgress().data ?? EMPTY_PROGRESS;
  const normalizedTopic = topic.trim();
  if (!normalizedTopic) {
    return { ok: false, error: 'Cannot record empty topic.' };
  }

  const nextEntry: StudiedTopicRecord = {
    topic: normalizedTopic,
    subject: subject.trim() || 'Engineering',
    studiedAt: new Date().toISOString(),
    source,
  };

  // Deduplicate exact latest topic so list stays clean while updating recency.
  const filtered = current.topicsStudied.filter(
    (item) => !(item.topic.toLowerCase() === normalizedTopic.toLowerCase() && item.subject === nextEntry.subject)
  );

  return writeStorageJson(STORAGE_KEYS.PROGRESS, {
    ...current,
    topicsStudied: [nextEntry, ...filtered].slice(0, 30),
  });
}

export function recordQuizAttempt(input: {
  topicId: string;
  topic: string;
  subject: string;
  details: QuizAttemptAnswer[];
}): StorageResult<LearningProgressData> {
  if (input.details.length === 0) {
    return { ok: false, error: 'Cannot save an empty quiz attempt.' };
  }
  const current = loadProgress().data ?? EMPTY_PROGRESS;
  const correctCount = input.details.filter((d) => d.isCorrect).length;
  const totalQuestions = input.details.length;
  const attempt: QuizAttemptRecord = {
    id: `attempt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    topicId: input.topicId,
    topic: input.topic,
    subject: input.subject,
    totalQuestions,
    correctCount,
    incorrectCount: totalQuestions - correctCount,
    attemptedAt: new Date().toISOString(),
    details: input.details,
  };

  return writeStorageJson(STORAGE_KEYS.PROGRESS, {
    ...current,
    quizAttempts: [attempt, ...current.quizAttempts].slice(0, 50),
  });
}

export interface TopicPerformanceSummary {
  topic: string;
  subject: string;
  attempts: number;
  correct: number;
  total: number;
  accuracyPercent: number;
}

export interface ProgressSummaryMetrics {
  uniqueTopicsCount: number;
  quizzesAttemptedCount: number;
  totalQuestionsAnswered: number;
  totalCorrect: number;
  totalIncorrect: number;
  overallAccuracyPercent: number | null;
  topicBreakdown: TopicPerformanceSummary[];
}

export function calculateProgressMetrics(data: LearningProgressData): ProgressSummaryMetrics {
  const uniqueTopics = new Set(
    data.topicsStudied.map((t) => `${t.subject}::${t.topic.toLowerCase()}`)
  );

  let totalQuestionsAnswered = 0;
  let totalCorrect = 0;
  let totalIncorrect = 0;

  const byTopic = new Map<string, TopicPerformanceSummary>();

  for (const attempt of data.quizAttempts) {
    totalQuestionsAnswered += attempt.totalQuestions;
    totalCorrect += attempt.correctCount;
    totalIncorrect += attempt.incorrectCount;

    const key = `${attempt.subject}::${attempt.topic}`;
    const prev = byTopic.get(key) ?? {
      topic: attempt.topic,
      subject: attempt.subject,
      attempts: 0,
      correct: 0,
      total: 0,
      accuracyPercent: 0,
    };
    prev.attempts += 1;
    prev.correct += attempt.correctCount;
    prev.total += attempt.totalQuestions;
    prev.accuracyPercent = prev.total > 0 ? Math.round((prev.correct / prev.total) * 100) : 0;
    byTopic.set(key, prev);
  }

  const overallAccuracyPercent =
    totalQuestionsAnswered > 0
      ? Math.round((totalCorrect / totalQuestionsAnswered) * 100)
      : null;

  return {
    uniqueTopicsCount: uniqueTopics.size,
    quizzesAttemptedCount: data.quizAttempts.length,
    totalQuestionsAnswered,
    totalCorrect,
    totalIncorrect,
    overallAccuracyPercent,
    topicBreakdown: Array.from(byTopic.values()),
  };
}
