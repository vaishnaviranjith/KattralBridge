import { Square, Volume2 } from 'lucide-react';
import { useSpeechSynthesis } from '../hooks/useSpeechSynthesis';
import type { LanguageCode } from '../types/learning';

interface SpeechControlsProps {
  textToRead: string;
  language: LanguageCode;
  label?: string;
}

export function SpeechControls({
  textToRead,
  language,
  label = 'Read Explanation Aloud',
}: SpeechControlsProps) {
  const { supported, speaking, hasTamilVoice, statusMessage, speak, stop } = useSpeechSynthesis();

  return (
    <div className="kb-card" style={{ padding: 'var(--kb-space-4)' }}>
      <div className="kb-row-wrap" style={{ justifyContent: 'space-between' }}>
        <div>
          <strong style={{ display: 'block', fontSize: 'var(--kb-text-sm)' }}>{label}</strong>
          <span className="kb-hint" style={{ display: 'block', marginTop: '0.2rem' }}>
            {statusMessage}
          </span>
        </div>

        <div className="kb-row-wrap">
          <button
            type="button"
            className="kb-btn kb-btn-secondary"
            disabled={!supported || !textToRead.trim()}
            onClick={() => speak(textToRead, language)}
            aria-label={speaking ? 'Restart speech playback' : 'Play explanation audio'}
          >
            <Volume2 size={16} aria-hidden="true" />
            <span>{speaking ? 'Restart Audio' : 'Listen'}</span>
          </button>

          {speaking && (
            <button
              type="button"
              className="kb-btn kb-btn-primary"
              onClick={stop}
              aria-label="Stop speech playback"
            >
              <Square size={15} aria-hidden="true" />
              <span>Stop</span>
            </button>
          )}
        </div>
      </div>

      {supported && language !== 'english' && !hasTamilVoice && (
        <p className="kb-hint" style={{ margin: '0.5rem 0 0', color: 'var(--kb-warning-text)' }}>
          Limitation notice: Your browser did not report an installed Tamil voice pack, so mixed Tamil
          words may be skipped or read with an English voice.
        </p>
      )}
    </div>
  );
}
