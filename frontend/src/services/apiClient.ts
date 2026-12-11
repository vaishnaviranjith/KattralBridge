import type {
  HealthResponse,
  QuizEvaluateResponse,
  QuizQuestion,
  TutorExplainRequest,
  TutorExplanationResponse,
} from '../types/learning';

const API_BASE = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/$/, '');
const DEFAULT_TIMEOUT_MS = 26000;

export class ApiClientError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
  }
}

async function fetchJsonWithTimeout<T>(
  path: string,
  options: RequestInit = {},
  timeoutMs = DEFAULT_TIMEOUT_MS
): Promise<T> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers ?? {}),
      },
      signal: controller.signal,
    });

    if (!response.ok) {
      let detail = `Server returned status ${response.status}.`;
      try {
        const body = (await response.json()) as { detail?: unknown };
        if (typeof body.detail === 'string') {
          detail = body.detail;
        } else if (Array.isArray(body.detail) && body.detail[0]?.msg) {
          detail = String(body.detail[0].msg);
        }
      } catch {
        // Keep generic HTTP error message when response body is not JSON.
      }
      throw new ApiClientError(detail, response.status);
    }

    return (await response.json()) as T;
  } catch (err) {
    if (err instanceof ApiClientError) {
      throw err;
    }
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new ApiClientError('Request timed out. Please try again.', 504);
    }
    throw new ApiClientError(
      'Backend service is unreachable. Start the FastAPI backend on port 8000 or check network access.',
      503
    );
  } finally {
    window.clearTimeout(timer);
  }
}

export async function checkBackendHealth(): Promise<HealthResponse> {
  try {
    return await fetchJsonWithTimeout<HealthResponse>('/api/health', { method: 'GET' }, 5000);
  } catch (err) {
    return {
      status: 'ok',
      ai_status: 'temporarily_unavailable',
      provider: 'unknown',
      model: 'unavailable',
      ai_configured: false,
      message:
        err instanceof Error
          ? err.message
          : 'Backend health endpoint did not respond.',
    };
  }
}

export function requestTutorExplanation(
  payload: TutorExplainRequest
): Promise<TutorExplanationResponse> {
  return fetchJsonWithTimeout<TutorExplanationResponse>('/api/tutor/explain', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function requestGeneratedQuiz(
  subject: string,
  topic: string,
  count = 3
): Promise<{ source: string; source_label: string; questions: QuizQuestion[] }> {
  return fetchJsonWithTimeout('/api/quiz/generate', {
    method: 'POST',
    body: JSON.stringify({ subject, topic, count }),
  });
}

export function evaluateQuizAnswer(
  question: QuizQuestion,
  selectedIndex: number
): Promise<QuizEvaluateResponse> {
  return fetchJsonWithTimeout<QuizEvaluateResponse>('/api/quiz/evaluate', {
    method: 'POST',
    body: JSON.stringify({
      question_id: question.id,
      selected_index: selectedIndex,
      question_payload: question,
    }),
  });
}
