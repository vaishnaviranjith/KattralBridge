import type { LanguageCode, SmartNote } from '../../types/learning';
import { readStorageJson, STORAGE_KEYS, writeStorageJson, type StorageResult } from '../../utils/storage';

export interface CreateNoteInput {
  title: string;
  subject: string;
  topic: string;
  language: LanguageCode;
  aiSummary: string;
  personalNotes: string;
}

export function loadNotes(): StorageResult<SmartNote[]> {
  const res = readStorageJson<SmartNote[]>(STORAGE_KEYS.NOTES, []);
  if (!Array.isArray(res.data)) {
    return { ok: true, data: [] };
  }
  return res;
}

export function createNote(input: CreateNoteInput): StorageResult<SmartNote[]> {
  const title = input.title.trim();
  if (!title) {
    return { ok: false, error: 'Please enter a note title before saving.' };
  }
  const existing = loadNotes();
  const list = existing.data ?? [];
  const now = new Date().toISOString();
  const nextNote: SmartNote = {
    id: `note-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    title,
    subject: input.subject.trim() || 'General Engineering',
    topic: input.topic.trim() || title,
    language: input.language,
    aiSummary: input.aiSummary.trim(),
    personalNotes: input.personalNotes.trim(),
    createdAt: now,
    updatedAt: now,
  };
  return writeStorageJson(STORAGE_KEYS.NOTES, [nextNote, ...list]);
}

export function updateNote(
  noteId: string,
  patch: Partial<Pick<SmartNote, 'title' | 'subject' | 'personalNotes'>>
): StorageResult<SmartNote[]> {
  const existing = loadNotes();
  const list = existing.data ?? [];
  const next = list.map((item) =>
    item.id === noteId
      ? {
          ...item,
          title: patch.title !== undefined ? patch.title.trim() || item.title : item.title,
          subject: patch.subject !== undefined ? patch.subject : item.subject,
          personalNotes:
            patch.personalNotes !== undefined ? patch.personalNotes : item.personalNotes,
          updatedAt: new Date().toISOString(),
        }
      : item
  );
  return writeStorageJson(STORAGE_KEYS.NOTES, next);
}

export function deleteNote(noteId: string): StorageResult<SmartNote[]> {
  const existing = loadNotes();
  const list = existing.data ?? [];
  const next = list.filter((item) => item.id !== noteId);
  return writeStorageJson(STORAGE_KEYS.NOTES, next);
}

export function filterNotes(
  notes: SmartNote[],
  searchQuery: string,
  subjectFilter: string
): SmartNote[] {
  const q = searchQuery.trim().toLowerCase();
  return notes.filter((n) => {
    const matchesSubject = subjectFilter === 'All' || n.subject === subjectFilter;
    if (!matchesSubject) return false;
    if (!q) return true;
    return (
      n.title.toLowerCase().includes(q) ||
      n.topic.toLowerCase().includes(q) ||
      n.aiSummary.toLowerCase().includes(q) ||
      n.personalNotes.toLowerCase().includes(q)
    );
  });
}
