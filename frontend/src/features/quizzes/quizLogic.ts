import type { QuizAttemptAnswer, QuizEvaluateResponse, QuizQuestion } from '../../types/learning';

export function evaluateQuestionLocally(
  question: QuizQuestion,
  selectedIndex: number
): QuizEvaluateResponse {
  if (selectedIndex < 0 || selectedIndex >= question.options.length) {
    throw new Error('Selected option index is out of range.');
  }
  const isCorrect = selectedIndex === question.correct_index;
  return {
    question_id: question.id,
    is_correct: isCorrect,
    selected_index: selectedIndex,
    correct_index: question.correct_index,
    correct_option: question.options[question.correct_index],
    feedback_title: isCorrect ? 'Correct Answer!' : 'Not Quite — Review Concept',
    explanation: question.explanation,
    misconception_note: question.misconception_note,
  };
}

export function buildAttemptAnswerRecord(
  question: QuizQuestion,
  selectedIndex: number,
  evaluation: QuizEvaluateResponse
): QuizAttemptAnswer {
  return {
    questionId: question.id,
    prompt: question.prompt,
    selectedOption: question.options[selectedIndex] ?? 'Unknown option',
    correctOption: evaluation.correct_option,
    isCorrect: evaluation.is_correct,
    explanation: evaluation.explanation,
  };
}
