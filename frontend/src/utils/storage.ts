export interface StorageResult<T> {
  ok: boolean;
  data?: T;
  error?: string;
}

export const STORAGE_KEYS = {
  NOTES: 'kattral_notes_v1',
  PROGRESS: 'kattral_progress_v1',
  ACCESSIBILITY: 'kattral_accessibility_v1',
} as const;

export function readStorageJson<T>(key: string, fallback: T): StorageResult<T> {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return { ok: false, data: fallback, error: 'Browser localStorage is unavailable.' };
    }
    const raw = window.localStorage.getItem(key);
    if (!raw) {
      return { ok: true, data: fallback };
    }
    const parsed = JSON.parse(raw) as T;
    return { ok: true, data: parsed };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to read saved browser data.';
    return { ok: false, data: fallback, error: message };
  }
}

export function writeStorageJson<T>(key: string, value: T): StorageResult<T> {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return { ok: false, error: 'Browser localStorage is unavailable; changes cannot persist.' };
    }
    window.localStorage.setItem(key, JSON.stringify(value));
    return { ok: true, data: value };
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Storage quota exceeded or blocked by browser settings.';
    return { ok: false, error: message };
  }
}

export function clearAllLearningStorage(): StorageResult<null> {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return { ok: false, error: 'Browser localStorage is unavailable.' };
    }
    window.localStorage.removeItem(STORAGE_KEYS.NOTES);
    window.localStorage.removeItem(STORAGE_KEYS.PROGRESS);
    window.localStorage.removeItem(STORAGE_KEYS.ACCESSIBILITY);
    return { ok: true, data: null };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to clear local data.';
    return { ok: false, error: message };
  }
}
