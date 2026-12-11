import { Accessibility, AlertTriangle, Eye, RotateCcw, ShieldCheck, Wifi } from 'lucide-react';
import { SpeechControls } from '../components/SpeechControls';
import { useAccessibility } from '../features/accessibility/AccessibilityContext';
import type { TextScaleOption } from '../types/learning';

interface AccessibilityPageProps {
  onClearAllData: () => void;
}

export function AccessibilityPage({ onClearAllData }: AccessibilityPageProps) {
  const {
    settings,
    storageWarning,
    setTextScale,
    setHighReadability,
    setReducedMotion,
    setLowDataMode,
    resetAccessibility,
  } = useAccessibility();

  const sampleReadingText =
    settings.preferredLanguage === 'tamil'
      ? 'கற்றல் பிரிட்ஜ் உங்கள் மொழியில் பொறியியல் பாடங்களை எளிமையாகக் கற்க உதவுகிறது.'
      : settings.preferredLanguage === 'tamil_english'
        ? 'KattralBridge helps you understand engineering concepts like Process Scheduling clearly in Tamil and English.'
        : 'KattralBridge helps engineering students understand complex concepts with clear step-by-step explanations.';

  return (
    <div className="kb-stack" style={{ gap: 'var(--kb-space-5)' }}>
      <header className="kb-page-header" style={{ marginBottom: 0 }}>
        <div>
          <span className="kb-pill-tag">Module 6 • Accessible Education</span>
          <h1 className="kb-page-title">Accessibility & Inclusive Learning Mode</h1>
          <p className="kb-page-subtitle">
            Customize text size, reading comfort, reduced motion, browser text-to-speech, and
            low-data optimizations. Every change applies immediately.
          </p>
        </div>

        <button type="button" className="kb-btn kb-btn-secondary" onClick={resetAccessibility}>
          <RotateCcw size={16} aria-hidden="true" />
          <span>Reset Defaults</span>
        </button>
      </header>

      {storageWarning && (
        <div className="kb-alert kb-alert-error" role="alert">
          <AlertTriangle size={18} aria-hidden="true" />
          <span>{storageWarning}</span>
        </div>
      )}

      <div className="kb-grid-2">
        {/* Text Size Control */}
        <section className="kb-card kb-card-accent">
          <h2 className="kb-card-title">
            <Accessibility size={18} aria-hidden="true" style={{ color: 'var(--kb-orange-400)' }} />
            <span>Text Size Scaling</span>
          </h2>
          <p className="kb-card-muted" style={{ marginBottom: '1rem' }}>
            Current scale: <strong>{settings.textScale}%</strong>
          </p>
          <div className="kb-row-wrap" role="group" aria-label="Text scaling options">
            {([100, 115, 130] as TextScaleOption[]).map((scale) => (
              <button
                key={scale}
                type="button"
                className={`kb-btn ${settings.textScale === scale ? 'kb-btn-primary' : 'kb-btn-secondary'}`}
                aria-pressed={settings.textScale === scale}
                onClick={() => setTextScale(scale)}
              >
                <span>{scale}%</span>
              </button>
            ))}
          </div>
        </section>

        {/* Visual Readability & Motion */}
        <section className="kb-card">
          <h2 className="kb-card-title">
            <Eye size={18} aria-hidden="true" style={{ color: 'var(--kb-orange-400)' }} />
            <span>Readability & Motion</span>
          </h2>

          <div className="kb-stack">
            <label
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '1rem',
                cursor: 'pointer',
              }}
            >
              <span>
                <strong>High Readability Mode</strong>
                <span className="kb-hint" style={{ display: 'block' }}>
                  Increases line spacing (1.8x), letter spacing, and card border contrast.
                </span>
              </span>
              <input
                type="checkbox"
                checked={settings.highReadability}
                onChange={(e) => setHighReadability(e.target.checked)}
                style={{ width: '22px', height: '22px', accentColor: 'var(--kb-orange-500)' }}
              />
            </label>

            <label
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '1rem',
                cursor: 'pointer',
              }}
            >
              <span>
                <strong>Reduced Motion</strong>
                <span className="kb-hint" style={{ display: 'block' }}>
                  Disables hover transitions and smooth scrolling.
                </span>
              </span>
              <input
                type="checkbox"
                checked={settings.reducedMotion}
                onChange={(e) => setReducedMotion(e.target.checked)}
                style={{ width: '22px', height: '22px', accentColor: 'var(--kb-orange-500)' }}
              />
            </label>
          </div>
        </section>

        {/* Low-Data Friendly Mode */}
        <section className="kb-card">
          <h2 className="kb-card-title">
            <Wifi size={18} aria-hidden="true" style={{ color: 'var(--kb-orange-400)' }} />
            <span>Low-Data Friendly Mode</span>
          </h2>

          <label
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '1rem',
              cursor: 'pointer',
            }}
          >
            <span>
              <strong>Enable Low-Data Mode</strong>
              <span className="kb-hint" style={{ display: 'block' }}>
                Uses solid flat surfaces without heavy gradients/shadows, skips background status
                re-polls, and avoids non-essential network assets.
              </span>
            </span>
            <input
              type="checkbox"
              checked={settings.lowDataMode}
              onChange={(e) => setLowDataMode(e.target.checked)}
              style={{ width: '22px', height: '22px', accentColor: 'var(--kb-orange-500)' }}
            />
          </label>
        </section>

        {/* Privacy & Local Data Control */}
        <section className="kb-card">
          <h2 className="kb-card-title">
            <ShieldCheck size={18} aria-hidden="true" style={{ color: 'var(--kb-orange-400)' }} />
            <span>Data & Accessibility Notice</span>
          </h2>
          <p className="kb-card-muted" style={{ marginBottom: '0.85rem' }}>
            Notes, progress, and accessibility settings are saved only in your browser&apos;s{' '}
            <code>localStorage</code>. KattralBridge supports keyboard focus, semantic headings, and
            status announcements, though independent full screen-reader lab certification is not
            claimed without formal user testing.
          </p>
          <button type="button" className="kb-btn kb-btn-danger" onClick={onClearAllData}>
            <span>Erase All Locally Stored Data</span>
          </button>
        </section>
      </div>

      {/* Speech Synthesis Test & Voice Disclosure */}
      <SpeechControls
        label="Text-to-Speech Capability Check & Sample Audio"
        textToRead={sampleReadingText}
        language={settings.preferredLanguage}
      />
    </div>
  );
}
