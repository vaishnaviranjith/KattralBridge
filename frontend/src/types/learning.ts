export type LanguageCode = 'tamil_english' | 'tamil' | 'english';

export type PageId =
  | 'dashboard'
  | 'tutor'
  | 'concepts'
  | 'notes'
  | 'quizzes'
  | 'progress'
  | 'accessibility';

export type AIStatusCode =
  | 'connected'
  | 'not_configured'
  | 'temporarily_unavailable'
  | 'demo_mode';

export interface HealthResponse {
  status: 'ok';
  ai_status: AIStatusCode;
  provider: string;
  model: string;
  ai_configured: boolean;
  message: string;
}

export interface KeyTerm {
  term: string;
  meaning: string;
}

export interface TutorExplainRequest {
  subject: string;
  topic: string;
  context?: string;
  language: LanguageCode;
}

export interface TutorExplanationResponse {
  topic: string;
  subject: string;
  language: LanguageCode;
  mode: 'live_ai' | 'demo';
  mode_label: string;
  provider_used: string;
  simple_definition: string;
  why_important: string;
  step_by_step: string[];
  practical_example: string;
  important_terms: KeyTerm[];
  common_misunderstanding: string;
  short_recap: string;
  suggested_practice_question: string;
  verification_notice: string;
  related_quiz_topic_id: string | null;
}

export interface EngineeringConcept {
  id: string;
  topic: string;
  subject: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  shortDescription: string;
  keyTerms: string[];
  explanation: string;
  tamilSummary: string;
  relatedConcepts: string[];
  practiceQuestion: string;
  quizTopicId: string;
}

export type QuestionType = 'mcq' | 'true_false';

export interface QuizQuestion {
  id: string;
  topic_id: string;
  subject: string;
  topic: string;
  type: QuestionType;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  prompt: string;
  options: string[];
  correct_index: number;
  explanation: string;
  misconception_note: string;
}

export interface QuizEvaluateResponse {
  question_id: string;
  is_correct: boolean;
  selected_index: number;
  correct_index: number;
  correct_option: string;
  feedback_title: string;
  explanation: string;
  misconception_note: string;
}

export interface SmartNote {
  id: string;
  title: string;
  subject: string;
  topic: string;
  language: LanguageCode;
  aiSummary: string;
  personalNotes: string;
  createdAt: string;
  updatedAt: string;
}

export interface StudiedTopicRecord {
  topic: string;
  subject: string;
  studiedAt: string;
  source: 'tutor' | 'concepts';
}

export interface QuizAttemptAnswer {
  questionId: string;
  prompt: string;
  selectedOption: string;
  correctOption: string;
  isCorrect: boolean;
  explanation: string;
}

export interface QuizAttemptRecord {
  id: string;
  topicId: string;
  topic: string;
  subject: string;
  totalQuestions: number;
  correctCount: number;
  incorrectCount: number;
  attemptedAt: string;
  details: QuizAttemptAnswer[];
}

export interface LearningProgressData {
  topicsStudied: StudiedTopicRecord[];
  quizAttempts: QuizAttemptRecord[];
}

export type TextScaleOption = 100 | 115 | 130;

export interface AccessibilitySettings {
  textScale: TextScaleOption;
  highReadability: boolean;
  reducedMotion: boolean;
  lowDataMode: boolean;
  preferredLanguage: LanguageCode;
}
