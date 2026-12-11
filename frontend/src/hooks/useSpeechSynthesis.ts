import { useCallback, useEffect, useState } from 'react';
import type { LanguageCode } from '../types/learning';

export interface SpeechSupportInfo {
  supported: boolean;
  speaking: boolean;
  hasTamilVoice: boolean;
  hasEnglishVoice: boolean;
  detectedVoiceCount: number;
  statusMessage: string;
}

export function useSpeechSynthesis() {
  const isSupported =
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof SpeechSynthesisUtterance !== 'undefined';

  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [speaking, setSpeaking] = useState(false);

  const refreshVoices = useCallback(() => {
    if (!isSupported) return;
    try {
      setVoices(window.speechSynthesis.getVoices());
    } catch {
      setVoices([]);
    }
  }, [isSupported]);

  useEffect(() => {
    if (!isSupported) return;
    refreshVoices();
    const synth = window.speechSynthesis;
    if ('onvoiceschanged' in synth) {
      synth.addEventListener('voiceschanged', refreshVoices);
      return () => synth.removeEventListener('voiceschanged', refreshVoices);
    }
    return undefined;
  }, [isSupported, refreshVoices]);

  const stop = useCallback(() => {
    if (!isSupported) return;
    window.speechSynthesis.cancel();
    setSpeaking(false);
  }, [isSupported]);

  const tamilVoice = voices.find((v) => v.lang.toLowerCase().startsWith('ta'));
  const englishVoice =
    voices.find((v) => v.lang.toLowerCase().startsWith('en-in')) ??
    voices.find((v) => v.lang.toLowerCase().startsWith('en'));

  const speak = useCallback(
    (text: string, language: LanguageCode = 'english') => {
      if (!isSupported || !text.trim()) return;
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);

      if (language === 'tamil' && tamilVoice) {
        utterance.voice = tamilVoice;
        utterance.lang = tamilVoice.lang;
      } else if (englishVoice) {
        utterance.voice = englishVoice;
        utterance.lang = englishVoice.lang;
      } else {
        utterance.lang = 'en-US';
      }

      utterance.rate = 0.96;
      utterance.onstart = () => setSpeaking(true);
      utterance.onend = () => setSpeaking(false);
      utterance.onerror = () => setSpeaking(false);

      setSpeaking(true);
      window.speechSynthesis.speak(utterance);
    },
    [englishVoice, isSupported, tamilVoice]
  );

  useEffect(() => stop, [stop]);

  let statusMessage = 'Browser speech synthesis is unavailable in this environment.';
  if (isSupported) {
    if (voices.length === 0) {
      statusMessage =
        'Speech synthesis API detected, but no system voices reported yet (voices load lazily in some browsers).';
    } else if (tamilVoice) {
      statusMessage = `Detected Tamil (${tamilVoice.name}) and English speech voices.`;
    } else {
      statusMessage =
        'English voice detected, but no native Tamil (ta-IN) voice was found in this browser/OS. Mixed Tamil-English text will fall back to English pronunciation.';
    }
  }

  const info: SpeechSupportInfo = {
    supported: isSupported,
    speaking,
    hasTamilVoice: Boolean(tamilVoice),
    hasEnglishVoice: Boolean(englishVoice),
    detectedVoiceCount: voices.length,
    statusMessage,
  };

  return { ...info, speak, stop };
}
