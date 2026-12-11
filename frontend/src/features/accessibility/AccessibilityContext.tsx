import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { AccessibilitySettings, LanguageCode, TextScaleOption } from '../../types/learning';
import { readStorageJson, STORAGE_KEYS, writeStorageJson } from '../../utils/storage';

export const DEFAULT_ACCESSIBILITY: AccessibilitySettings = {
  textScale: 100,
  highReadability: false,
  reducedMotion: false,
  lowDataMode: false,
  preferredLanguage: 'tamil_english',
};

interface AccessibilityContextValue {
  settings: AccessibilitySettings;
  storageWarning: string | null;
  liveAnnouncement: string;
  announce: (message: string) => void;
  setTextScale: (scale: TextScaleOption) => void;
  setHighReadability: (enabled: boolean) => void;
  setReducedMotion: (enabled: boolean) => void;
  setLowDataMode: (enabled: boolean) => void;
  setPreferredLanguage: (lang: LanguageCode) => void;
  resetAccessibility: () => void;
}

const AccessibilityContext = createContext<AccessibilityContextValue | null>(null);

export function applyAccessibilityAttributes(settings: AccessibilitySettings): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.setAttribute('data-text-scale', String(settings.textScale));
  root.setAttribute('data-high-readability', String(settings.highReadability));
  root.setAttribute('data-reduced-motion', String(settings.reducedMotion));
  root.setAttribute('data-low-data', String(settings.lowDataMode));
}

export function AccessibilityProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<AccessibilitySettings>(() => {
    const res = readStorageJson<AccessibilitySettings>(
      STORAGE_KEYS.ACCESSIBILITY,
      DEFAULT_ACCESSIBILITY
    );
    return { ...DEFAULT_ACCESSIBILITY, ...(res.data ?? {}) };
  });
  const [storageWarning, setStorageWarning] = useState<string | null>(null);
  const [liveAnnouncement, setLiveAnnouncement] = useState('');

  useEffect(() => {
    applyAccessibilityAttributes(settings);
  }, [settings]);

  const updateAndPersist = (next: AccessibilitySettings, announceText?: string) => {
    setSettings(next);
    const res = writeStorageJson(STORAGE_KEYS.ACCESSIBILITY, next);
    setStorageWarning(res.ok ? null : res.error ?? 'Failed to save accessibility preferences.');
    if (announceText) {
      setLiveAnnouncement(announceText);
    }
  };

  const value: AccessibilityContextValue = {
    settings,
    storageWarning,
    liveAnnouncement,
    announce: (msg: string) => setLiveAnnouncement(msg),
    setTextScale: (textScale) =>
      updateAndPersist({ ...settings, textScale }, `Text size set to ${textScale} percent.`),
    setHighReadability: (highReadability) =>
      updateAndPersist(
        { ...settings, highReadability },
        `High readability mode ${highReadability ? 'enabled' : 'disabled'}.`
      ),
    setReducedMotion: (reducedMotion) =>
      updateAndPersist(
        { ...settings, reducedMotion },
        `Reduced motion ${reducedMotion ? 'enabled' : 'disabled'}.`
      ),
    setLowDataMode: (lowDataMode) =>
      updateAndPersist(
        { ...settings, lowDataMode },
        `Low-data friendly mode ${lowDataMode ? 'enabled' : 'disabled'}.`
      ),
    setPreferredLanguage: (preferredLanguage) =>
      updateAndPersist(
        { ...settings, preferredLanguage },
        `Preferred explanation language changed to ${preferredLanguage.replace('_', ' and ')}.`
      ),
    resetAccessibility: () =>
      updateAndPersist(DEFAULT_ACCESSIBILITY, 'Accessibility settings reset to defaults.'),
  };

  return <AccessibilityContext.Provider value={value}>{children}</AccessibilityContext.Provider>;
}

export function useAccessibility(): AccessibilityContextValue {
  const ctx = useContext(AccessibilityContext);
  if (!ctx) {
    throw new Error('useAccessibility must be used inside AccessibilityProvider');
  }
  return ctx;
}
