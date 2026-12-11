import { useState, type FormEvent } from 'react';
import { AlertTriangle, NotebookPen, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { ENGINEERING_SUBJECTS } from '../data/concepts';
import { filterNotes } from '../features/notes/notesStorage';
import type { LanguageCode, SmartNote } from '../types/learning';

interface NotesPageProps {
  notes: SmartNote[];
  storageError: string | null;
  onCreateNote: (input: {
    title: string;
    subject: string;
    topic: string;
    language: LanguageCode;
    aiSummary: string;
    personalNotes: string;
  }) => boolean;
  onUpdateNote: (
    id: string,
    patch: Partial<Pick<SmartNote, 'title' | 'subject' | 'personalNotes'>>
  ) => boolean;
  onDeleteNote: (id: string) => void;
}

export function NotesPage({
  notes,
  storageError,
  onCreateNote,
  onUpdateNote,
  onDeleteNote,
}: NotesPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('All');

  // New note form state
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState<string>(ENGINEERING_SUBJECTS[0]);
  const [personalNotes, setPersonalNotes] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  // Edit state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editBody, setEditBody] = useState('');

  const filteredNotes = filterNotes(notes, searchQuery, subjectFilter);

  const handleAddSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setFormError('Please enter a title for your study note.');
      return;
    }
    setFormError(null);
    const ok = onCreateNote({
      title,
      subject,
      topic: title.trim(),
      language: 'tamil_english',
      aiSummary: '',
      personalNotes,
    });
    if (ok) {
      setTitle('');
      setPersonalNotes('');
    }
  };

  const startEdit = (note: SmartNote) => {
    setEditingId(note.id);
    setEditTitle(note.title);
    setEditBody(note.personalNotes);
  };

  const saveEdit = (noteId: string) => {
    if (!editTitle.trim()) return;
    const ok = onUpdateNote(noteId, { title: editTitle, personalNotes: editBody });
    if (ok) {
      setEditingId(null);
    }
  };

  return (
    <div className="kb-stack" style={{ gap: 'var(--kb-space-5)' }}>
      <header className="kb-page-header" style={{ marginBottom: 0 }}>
        <div>
          <span className="kb-pill-tag">Module 3 • Smart Notes</span>
          <h1 className="kb-page-title">Smart Study Notes</h1>
          <p className="kb-page-subtitle">
            Save AI Tutor summaries alongside your own exam takeaways. AI summaries are clearly
            labeled separately from your personal study notes.
          </p>
        </div>
      </header>

      {storageError && (
        <div className="kb-alert kb-alert-error" role="alert">
          <AlertTriangle size={18} aria-hidden="true" />
          <span>Storage error: {storageError}</span>
        </div>
      )}

      <div className="kb-workspace-split">
        <div className="kb-stack">
          {/* Search and Filter Bar */}
          <div className="kb-card">
            <div className="kb-grid-2">
              <div className="kb-form-group" style={{ marginBottom: 0 }}>
                <label className="kb-label" htmlFor="notes-search">
                  Search Notes
                </label>
                <div style={{ position: 'relative' }}>
                  <input
                    id="notes-search"
                    type="search"
                    className="kb-input"
                    placeholder="Search title, topic, or note text..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </div>

              <div className="kb-form-group" style={{ marginBottom: 0 }}>
                <label className="kb-label" htmlFor="notes-subject-filter">
                  Filter by Subject
                </label>
                <select
                  id="notes-subject-filter"
                  className="kb-select"
                  value={subjectFilter}
                  onChange={(e) => setSubjectFilter(e.target.value)}
                >
                  <option value="All">All Subjects ({notes.length})</option>
                  {ENGINEERING_SUBJECTS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                  <option value="General Engineering">General Engineering</option>
                </select>
              </div>
            </div>
          </div>

          {/* Notes List */}
          {filteredNotes.length === 0 ? (
            <div className="kb-card">
              <div className="kb-row-wrap">
                <Search size={18} aria-hidden="true" style={{ color: 'var(--kb-orange-400)' }} />
                <strong>No matching notes yet</strong>
              </div>
              <p className="kb-card-muted" style={{ marginTop: '0.5rem' }}>
                {notes.length === 0
                  ? 'Generate an explanation in AI Tutor and click "Save as Smart Note", or add a personal note using the form.'
                  : 'Try clearing your search filter to see your saved notes.'}
              </p>
            </div>
          ) : (
            filteredNotes.map((note) => {
              const isEditing = editingId === note.id;
              return (
                <article key={note.id} className="kb-card kb-card-accent">
                  <div className="kb-row-wrap" style={{ justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                    <span className="kb-pill-tag">{note.subject}</span>
                    <span className="kb-hint">
                      Saved: {new Date(note.createdAt).toLocaleDateString()}
                    </span>
                  </div>

                  {isEditing ? (
                    <div className="kb-stack">
                      <div className="kb-form-group" style={{ marginBottom: 0 }}>
                        <label className="kb-label" htmlFor={`edit-title-${note.id}`}>
                          Note Title
                        </label>
                        <input
                          id={`edit-title-${note.id}`}
                          className="kb-input"
                          value={editTitle}
                          onChange={(e) => setEditTitle(e.target.value)}
                        />
                      </div>
                      <div className="kb-form-group" style={{ marginBottom: 0 }}>
                        <label className="kb-label" htmlFor={`edit-body-${note.id}`}>
                          Your Personal Notes
                        </label>
                        <textarea
                          id={`edit-body-${note.id}`}
                          className="kb-textarea"
                          value={editBody}
                          onChange={(e) => setEditBody(e.target.value)}
                        />
                      </div>
                      <div className="kb-row-wrap">
                        <button
                          type="button"
                          className="kb-btn kb-btn-primary"
                          onClick={() => saveEdit(note.id)}
                        >
                          <span>Save Changes</span>
                        </button>
                        <button
                          type="button"
                          className="kb-btn kb-btn-secondary"
                          onClick={() => setEditingId(null)}
                        >
                          <span>Cancel</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <h2 className="kb-card-title">{note.title}</h2>

                      {note.aiSummary && (
                        <div className="kb-step-card" style={{ marginBottom: '0.75rem' }}>
                          <span className="kb-step-num">Tutor Summary Reference</span>
                          <p style={{ margin: 0, fontSize: 'var(--kb-text-sm)', whiteSpace: 'pre-line' }}>
                            {note.aiSummary}
                          </p>
                        </div>
                      )}

                      <div style={{ marginBottom: '0.9rem' }}>
                        <strong style={{ fontSize: 'var(--kb-text-xs)', color: 'var(--kb-orange-400)', textTransform: 'uppercase' }}>
                          Learner’s Personal Notes
                        </strong>
                        <p style={{ margin: '0.3rem 0 0', fontSize: 'var(--kb-text-sm)', whiteSpace: 'pre-line' }}>
                          {note.personalNotes || 'No personal notes added yet—click Edit to write your own takeaway.'}
                        </p>
                      </div>

                      <div className="kb-row-wrap">
                        <button
                          type="button"
                          className="kb-btn kb-btn-secondary"
                          onClick={() => startEdit(note)}
                        >
                          <Pencil size={15} aria-hidden="true" />
                          <span>Edit Note</span>
                        </button>
                        <button
                          type="button"
                          className="kb-btn kb-btn-danger"
                          onClick={() => onDeleteNote(note.id)}
                          aria-label={`Delete note ${note.title}`}
                        >
                          <Trash2 size={15} aria-hidden="true" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </>
                  )}
                </article>
              );
            })
          )}
        </div>

        {/* Create New Manual Note Card */}
        <aside>
          <form className="kb-card" onSubmit={handleAddSubmit} noValidate>
            <h2 className="kb-card-title">
              <NotebookPen size={18} aria-hidden="true" style={{ color: 'var(--kb-orange-400)' }} />
              <span>Create Personal Note</span>
            </h2>

            <div className="kb-form-group">
              <label className="kb-label" htmlFor="new-note-title">
                Note Title
              </label>
              <input
                id="new-note-title"
                type="text"
                className="kb-input"
                placeholder="e.g., Round Robin vs FCFS Exam Points"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (formError) setFormError(null);
                }}
              />
            </div>

            <div className="kb-form-group">
              <label className="kb-label" htmlFor="new-note-subject">
                Subject
              </label>
              <select
                id="new-note-subject"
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
              <label className="kb-label" htmlFor="new-note-body">
                Your Notes
              </label>
              <textarea
                id="new-note-body"
                className="kb-textarea"
                placeholder="Write key formulas, Tamil reminders, or questions to revisit..."
                value={personalNotes}
                onChange={(e) => setPersonalNotes(e.target.value)}
              />
            </div>

            {formError && (
              <div className="kb-alert kb-alert-error" role="alert">
                <AlertTriangle size={16} aria-hidden="true" />
                <span>{formError}</span>
              </div>
            )}

            <button type="submit" className="kb-btn kb-btn-primary" style={{ width: '100%' }}>
              <Plus size={16} aria-hidden="true" />
              <span>Add Smart Note</span>
            </button>
          </form>
        </aside>
      </div>
    </div>
  );
}
