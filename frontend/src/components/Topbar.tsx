import { Accessibility, Menu, X } from 'lucide-react';
import type { HealthResponse, LanguageCode, PageId } from '../types/learning';
import { BrandLogo } from './BrandLogo';
import { StatusBadge } from './StatusBadge';

interface TopbarProps {
  currentPage: PageId;
  onNavigate: (page: PageId) => void;
  language: LanguageCode;
  onLanguageChange: (lang: LanguageCode) => void;
  health: HealthResponse;
  mobileMenuOpen: boolean;
  onToggleMobileMenu: () => void;
}

const LANGUAGES: { code: LanguageCode; label: string; ariaLabel: string }[] = [
  { code: 'tamil', label: 'தமிழ்', ariaLabel: 'Tamil language' },
  { code: 'english', label: 'English', ariaLabel: 'English language' },
  { code: 'tamil_english', label: 'தமிழ் + Eng', ariaLabel: 'Tamil plus English bilingual' },
];

export function Topbar({
  currentPage,
  onNavigate,
  language,
  onLanguageChange,
  health,
  mobileMenuOpen,
  onToggleMobileMenu,
}: TopbarProps) {
  return (
    <header className="kb-topbar">
      <div className="kb-topbar-left">
        <button
          type="button"
          className="kb-btn kb-btn-secondary kb-mobile-menu-btn"
          aria-expanded={mobileMenuOpen}
          aria-controls="kb-sidebar-nav"
          aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          onClick={onToggleMobileMenu}
        >
          {mobileMenuOpen ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
        </button>

        <button
          type="button"
          className="kb-brand-btn"
          onClick={() => onNavigate('dashboard')}
          aria-label="Go to KattralBridge Dashboard"
        >
          <BrandLogo size={34} />
          <span>
            <span className="kb-brand-title">KattralBridge</span>
            <span className="kb-brand-sub">Understand Engineering. Learn in Your Language.</span>
          </span>
        </button>
      </div>

      <div className="kb-topbar-controls">
        <div className="kb-lang-group" role="group" aria-label="Explanation language">
          {LANGUAGES.map((item) => {
            const active = language === item.code;
            return (
              <button
                key={item.code}
                type="button"
                className={`kb-lang-btn ${active ? 'is-active' : ''}`}
                aria-pressed={active}
                aria-label={item.ariaLabel}
                onClick={() => onLanguageChange(item.code)}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          className={`kb-btn ${currentPage === 'accessibility' ? 'kb-btn-primary' : 'kb-btn-secondary'}`}
          onClick={() => onNavigate('accessibility')}
          aria-label="Open Accessibility Settings"
          title="Accessibility Settings"
          style={{ minHeight: '38px', padding: '0.35rem 0.75rem' }}
        >
          <Accessibility size={16} aria-hidden="true" />
          <span>Accessibility</span>
        </button>

        <StatusBadge status={health.ai_status} title={health.message} />
      </div>
    </header>
  );
}
