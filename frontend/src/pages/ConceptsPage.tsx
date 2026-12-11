import { useState } from 'react';
import { BookOpen, CheckSquare, Sparkles } from 'lucide-react';
import { ENGINEERING_SUBJECTS, STARTER_CONCEPTS } from '../data/concepts';
import type { EngineeringConcept } from '../types/learning';

interface ConceptsPageProps {
  onExplainInTutor: (concept: EngineeringConcept) => void;
  onStartQuiz: (concept: EngineeringConcept) => void;
}

export function ConceptsPage({ onExplainInTutor, onStartQuiz }: ConceptsPageProps) {
  const [selectedSubject, setSelectedSubject] = useState<string>('All');
  const [activeId, setActiveId] = useState<string>(STARTER_CONCEPTS[0].id);

  const filtered = STARTER_CONCEPTS.filter(
    (c) => selectedSubject === 'All' || c.subject === selectedSubject
  );
  const selectedConcept =
    filtered.find((c) => c.id === activeId) ?? filtered[0] ?? STARTER_CONCEPTS[0];

  return (
    <div className="kb-stack" style={{ gap: 'var(--kb-space-5)' }}>
      <header className="kb-page-header" style={{ marginBottom: 0 }}>
        <div>
          <span className="kb-pill-tag">Module 2 • Curriculum Library</span>
          <h1 className="kb-page-title">Engineering Concepts</h1>
          <p className="kb-page-subtitle">
            Browse curated starter concepts across five core engineering subjects with bilingual
            summaries, key terms, related topics, and instant practice quizzes.
          </p>
        </div>
      </header>

      <div className="kb-chip-row" role="group" aria-label="Filter concepts by subject">
        {['All', ...ENGINEERING_SUBJECTS].map((subj) => (
          <button
            key={subj}
            type="button"
            className={`kb-chip ${selectedSubject === subj ? 'is-selected' : ''}`}
            onClick={() => {
              setSelectedSubject(subj);
              const first = STARTER_CONCEPTS.find((c) => subj === 'All' || c.subject === subj);
              if (first) setActiveId(first.id);
            }}
          >
            {subj}
          </button>
        ))}
      </div>

      <div className="kb-workspace-split">
        <div className="kb-stack" aria-label="Concept list">
          {filtered.map((concept) => {
            const isSelected = selectedConcept?.id === concept.id;
            return (
              <article
                key={concept.id}
                className={`kb-card ${isSelected ? 'kb-card-accent' : ''}`}
              >
                <div className="kb-row-wrap" style={{ justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <span className="kb-pill-tag">{concept.subject}</span>
                  <span className="kb-hint" style={{ fontWeight: 700 }}>
                    {concept.difficulty}
                  </span>
                </div>
                <h2 className="kb-card-title">{concept.topic}</h2>
                <p className="kb-card-muted" style={{ marginBottom: '0.85rem' }}>
                  {concept.shortDescription}
                </p>
                <div className="kb-row-wrap">
                  <button
                    type="button"
                    className={`kb-btn ${isSelected ? 'kb-btn-primary' : 'kb-btn-secondary'}`}
                    onClick={() => setActiveId(concept.id)}
                  >
                    <BookOpen size={16} aria-hidden="true" />
                    <span>{isSelected ? 'Viewing Details' : 'Read Breakdown'}</span>
                  </button>
                  <button
                    type="button"
                    className="kb-btn kb-btn-secondary"
                    onClick={() => onExplainInTutor(concept)}
                  >
                    <Sparkles size={16} aria-hidden="true" />
                    <span>Explain in AI Tutor</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        {selectedConcept && (
          <aside className="kb-card kb-card-accent" aria-label="Selected concept details">
            <span className="kb-step-num">{selectedConcept.difficulty} Level</span>
            <h2 className="kb-card-title" style={{ fontSize: 'var(--kb-text-xl)' }}>
              {selectedConcept.topic}
            </h2>
            <p className="kb-hint" style={{ marginTop: 0, marginBottom: '1rem' }}>
              {selectedConcept.subject}
            </p>

            <div className="kb-stack" style={{ marginBottom: '1.25rem' }}>
              <div>
                <strong style={{ color: 'var(--kb-orange-400)', display: 'block', marginBottom: '0.25rem' }}>
                  Concept Explanation
                </strong>
                <p style={{ margin: 0, fontSize: 'var(--kb-text-sm)' }}>
                  {selectedConcept.explanation}
                </p>
              </div>

              <div className="kb-step-card">
                <strong style={{ color: 'var(--kb-orange-400)', display: 'block', marginBottom: '0.25rem' }}>
                  Tamil + English Summary
                </strong>
                <p style={{ margin: 0, fontSize: 'var(--kb-text-sm)' }}>
                  {selectedConcept.tamilSummary}
                </p>
              </div>

              <div>
                <strong style={{ color: 'var(--kb-orange-400)', display: 'block', marginBottom: '0.35rem' }}>
                  Key Technical Terms
                </strong>
                <div className="kb-chip-row">
                  {selectedConcept.keyTerms.map((term) => (
                    <span key={term} className="kb-chip" style={{ cursor: 'default' }}>
                      {term}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <strong style={{ color: 'var(--kb-orange-400)', display: 'block', marginBottom: '0.25rem' }}>
                  Related Concepts
                </strong>
                <p style={{ margin: 0, fontSize: 'var(--kb-text-sm)' }}>
                  {selectedConcept.relatedConcepts.join(' • ')}
                </p>
              </div>

              <div>
                <strong style={{ color: 'var(--kb-orange-400)', display: 'block', marginBottom: '0.25rem' }}>
                  Self-Check Prompt
                </strong>
                <p style={{ margin: 0, fontSize: 'var(--kb-text-sm)' }}>
                  {selectedConcept.practiceQuestion}
                </p>
              </div>
            </div>

            <div className="kb-stack">
              <button
                type="button"
                className="kb-btn kb-btn-primary"
                onClick={() => onStartQuiz(selectedConcept)}
              >
                <CheckSquare size={16} aria-hidden="true" />
                <span>Practice Quiz on This Topic</span>
              </button>
              <button
                type="button"
                className="kb-btn kb-btn-secondary"
                onClick={() => onExplainInTutor(selectedConcept)}
              >
                <Sparkles size={16} aria-hidden="true" />
                <span>Open Full Bilingual AI Breakdown</span>
              </button>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
