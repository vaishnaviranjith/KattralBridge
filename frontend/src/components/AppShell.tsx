import { useEffect, useState, type ReactNode } from 'react';
import { useAccessibility } from '../features/accessibility/AccessibilityContext';
import type { HealthResponse, PageId } from '../types/learning';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';

interface AppShellProps {
  currentPage: PageId;
  onNavigate: (page: PageId) => void;
  health: HealthResponse;
  children: ReactNode;
}

export function AppShell({ currentPage, onNavigate, health, children }: AppShellProps) {
  const { settings, setPreferredLanguage, liveAnnouncement } = useAccessibility();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!mobileMenuOpen) return undefined;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
        const toggleBtn = document.querySelector<HTMLButtonElement>('.kb-mobile-menu-btn');
        toggleBtn?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

  const handleNavigate = (page: PageId) => {
    setMobileMenuOpen(false);
    onNavigate(page);
  };

  return (
    <div className="kb-shell">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {liveAnnouncement}
      </div>

      <Topbar
        currentPage={currentPage}
        onNavigate={handleNavigate}
        language={settings.preferredLanguage}
        onLanguageChange={setPreferredLanguage}
        health={health}
        mobileMenuOpen={mobileMenuOpen}
        onToggleMobileMenu={() => setMobileMenuOpen((open) => !open)}
      />

      <div
        className={`kb-mobile-overlay ${mobileMenuOpen ? 'is-open' : ''}`}
        onClick={() => setMobileMenuOpen(false)}
        aria-hidden="true"
      />

      <div className="kb-body">
        <Sidebar
          currentPage={currentPage}
          onNavigate={handleNavigate}
          onCloseMobile={() => setMobileMenuOpen(false)}
          isOpenMobile={mobileMenuOpen}
          lowDataMode={settings.lowDataMode}
        />

        <main id="main-content" className="kb-main" tabIndex={-1}>
          {children}
        </main>
      </div>
    </div>
  );
}
