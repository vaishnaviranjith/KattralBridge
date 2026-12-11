import { useEffect, useState } from 'react';
import { AppShell } from './components/AppShell';
import { STARTER_CONCEPTS } from './data/concepts';
import {
  AccessibilityProvider,
  useAccessibility,
} from './features/accessibility/AccessibilityContext';
import {
  createNote,
  deleteNote,
  loadNotes,
  updateNote,
} from './features/notes/notesStorage';
import {
  loadProgress,
  recordQuizAttempt,
  recordStudiedTopic,
} from './features/progress/progressStorage';
import { AccessibilityPage } from './pages/AccessibilityPage';
import { ConceptsPage } from './pages/ConceptsPage';
import { DashboardPage } from './pages/DashboardPage';
import { NotesPage } from './pages/NotesPage';
import { ProgressPage } from './pages/ProgressPage';
import { QuizzesPage } from './pages/QuizzesPage';
import { TutorPage } from './pages/TutorPage';
import { checkBackendHealth } from './services/apiClient';
import type {
  EngineeringConcept,
  HealthResponse,
  LanguageCode,
  LearningProgressData,
  PageId,
  QuizAttemptAnswer,
  SmartNote,
  TutorExplanationResponse,
} from './types/learning';
import { clearAllLearningStorage } from './utils/storage';

const INITIAL_HEALTH: HealthResponse = {
  status: 'ok',
  ai_status: 'demo_mode',
  provider: 'none',
  model: 'prepared-demo-catalog',
  ai_configured: false,
  message: 'Checking backend AI status...',
};

function KattralBridgeWorkspace() {
  const { settings, announce, resetAccessibility } = useAccessibility();
  const [currentPage, setCurrentPage] = useState<PageId>('dashboard');
  const [health, setHealth] = useState<HealthResponse>(INITIAL_HEALTH);

  const [notes, setNotes] = useState<SmartNote[]>(() => loadNotes().data ?? []);
  const [notesError, setNotesError] = useState<string | null>(() => loadNotes().error ?? null);

  const [progress, setProgress] = useState<LearningProgressData>(
    () => loadProgress().data ?? { topicsStudied: [], quizAttempts: [] }
  );

  // Shared handoff state between Tutor <-> Concepts <-> Quizzes
  const [tutorSubject, setTutorSubject] = useState('Operating Systems');
  const [tutorTopic, setTutorTopic] = useState('Process Scheduling');
  const [tutorAutoTriggerKey, setTutorAutoTriggerKey] = useState(0);

  const [quizTopicIdOrName, setQuizTopicIdOrName] = useState('os-process-scheduling');
  const [quizSubject, setQuizSubject] = useState('Operating Systems');
  const [quizTopicLabel, setQuizTopicLabel] = useState('Process Scheduling');

  const refreshHealthNow = async () => {
    const result = await checkBackendHealth();
    setHealth(result);
  };

  useEffect(() => {
    let active = true;
    const fetchStatus = async () => {
      const result = await checkBackendHealth();
      if (active) {
        setHealth(result);
      }
    };
    void fetchStatus();

    // Respect Low-Data mode by skipping periodic background polling.
    if (settings.lowDataMode) {
      return () => {
        active = false;
      };
    }
    const interval = window.setInterval(fetchStatus, 60000);
    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, [settings.lowDataMode]);

  const handleTopicStudied = (topic: string, subject: string, source: 'tutor' | 'concepts' = 'tutor') => {
    const res = recordStudiedTopic(topic, subject, source);
    if (res.ok && res.data) {
      setProgress(res.data);
    }
  };

  const handleLaunchTutor = (subject: string, topic: string, autoRun = true) => {
    setTutorSubject(subject);
    setTutorTopic(topic);
    if (autoRun) {
      setTutorAutoTriggerKey((k) => k + 1);
    }
    setCurrentPage('tutor');
    announce(`Navigated to AI Tutor for ${topic}.`);
  };

  const handleLaunchQuiz = (topicIdOrName: string, subject: string, topicLabel: string) => {
    setQuizTopicIdOrName(topicIdOrName);
    setQuizSubject(subject);
    setQuizTopicLabel(topicLabel);
    setCurrentPage('quizzes');
    announce(`Started practice quiz for ${topicLabel}.`);
  };

  const handleCreateNote = (input: {
    title: string;
    subject: string;
    topic: string;
    language: LanguageCode;
    aiSummary: string;
    personalNotes: string;
  }): boolean => {
    const res = createNote(input);
    if (res.ok && res.data) {
      setNotes(res.data);
      setNotesError(null);
      announce(`Saved note ${input.title}.`);
      return true;
    }
    setNotesError(res.error ?? 'Failed to save note to browser storage.');
    return false;
  };

  const handleSaveTutorExplanationAsNote = (item: TutorExplanationResponse): boolean => {
    const aiSummary = [
      `Definition: ${item.simple_definition}`,
      `Example: ${item.practical_example}`,
      `Common Misunderstanding: ${item.common_misunderstanding}`,
      `Recap: ${item.short_recap}`,
    ].join('\n');
    return handleCreateNote({
      title: `${item.topic} (${item.subject})`,
      subject: item.subject,
      topic: item.topic,
      language: item.language,
      aiSummary,
      personalNotes: '',
    });
  };

  const handleUpdateNote = (
    id: string,
    patch: Partial<Pick<SmartNote, 'title' | 'subject' | 'personalNotes'>>
  ): boolean => {
    const res = updateNote(id, patch);
    if (res.ok && res.data) {
      setNotes(res.data);
      setNotesError(null);
      announce('Updated Smart Note.');
      return true;
    }
    setNotesError(res.error ?? 'Unable to update note.');
    return false;
  };

  const handleDeleteNote = (id: string) => {
    const res = deleteNote(id);
    if (res.ok && res.data) {
      setNotes(res.data);
      setNotesError(null);
      announce('Deleted note.');
    } else {
      setNotesError(res.error ?? 'Unable to delete note.');
    }
  };

  const handleQuizCompleted = (payload: {
    topicId: string;
    topic: string;
    subject: string;
    details: QuizAttemptAnswer[];
  }) => {
    const res = recordQuizAttempt(payload);
    if (res.ok && res.data) {
      setProgress(res.data);
      announce(`Saved quiz result for ${payload.topic}.`);
    }
  };

  const handleClearAllData = () => {
    const res = clearAllLearningStorage();
    if (res.ok) {
      setNotes([]);
      setProgress({ topicsStudied: [], quizAttempts: [] });
      setNotesError(null);
      resetAccessibility();
      announce('Cleared all local learning history and preferences.');
    } else {
      setNotesError(res.error ?? 'Unable to erase local storage.');
    }
  };

  return (
    <AppShell currentPage={currentPage} onNavigate={setCurrentPage} health={health}>
      {currentPage === 'dashboard' && (
        <DashboardPage
          health={health}
          progress={progress}
          notes={notes}
          concepts={STARTER_CONCEPTS}
          onNavigate={setCurrentPage}
          onLaunchTutorTopic={handleLaunchTutor}
          onLaunchQuizTopic={handleLaunchQuiz}
        />
      )}

      {currentPage === 'tutor' && (
        <TutorPage
          health={health}
          initialSubject={tutorSubject}
          initialTopic={tutorTopic}
          autoTriggerKey={tutorAutoTriggerKey}
          onTopicStudied={(t, s) => handleTopicStudied(t, s, 'tutor')}
          onStartQuiz={handleLaunchQuiz}
          onSaveAsNote={handleSaveTutorExplanationAsNote}
          onNavigate={setCurrentPage}
          onServiceStatusUpdate={(ai_status, message) =>
            setHealth((prev) => ({ ...prev, ai_status, message, ai_configured: false }))
          }
          onRefreshHealth={() => void refreshHealthNow()}
        />
      )}

      {currentPage === 'concepts' && (
        <ConceptsPage
          onExplainInTutor={(c: EngineeringConcept) => {
            handleTopicStudied(c.topic, c.subject, 'concepts');
            handleLaunchTutor(c.subject, c.topic, true);
          }}
          onStartQuiz={(c: EngineeringConcept) => {
            handleTopicStudied(c.topic, c.subject, 'concepts');
            handleLaunchQuiz(c.quizTopicId, c.subject, c.topic);
          }}
        />
      )}

      {currentPage === 'notes' && (
        <NotesPage
          notes={notes}
          storageError={notesError}
          onCreateNote={handleCreateNote}
          onUpdateNote={handleUpdateNote}
          onDeleteNote={handleDeleteNote}
        />
      )}

      {currentPage === 'quizzes' && (
        <QuizzesPage
          selectedTopicIdOrName={quizTopicIdOrName}
          selectedSubject={quizSubject}
          selectedTopicLabel={quizTopicLabel}
          onSelectTopic={(id, subj, label) => {
            setQuizTopicIdOrName(id);
            setQuizSubject(subj);
            setQuizTopicLabel(label);
          }}
          onQuizCompleted={handleQuizCompleted}
          onViewProgress={() => setCurrentPage('progress')}
        />
      )}

      {currentPage === 'progress' && (
        <ProgressPage
          progress={progress}
          notes={notes}
          onNavigate={setCurrentPage}
          onClearAllData={handleClearAllData}
        />
      )}

      {currentPage === 'accessibility' && (
        <AccessibilityPage onClearAllData={handleClearAllData} />
      )}
    </AppShell>
  );
}

export function App() {
  return (
    <AccessibilityProvider>
      <KattralBridgeWorkspace />
    </AccessibilityProvider>
  );
}

export default App;
