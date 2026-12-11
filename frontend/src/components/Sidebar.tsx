import {
  Accessibility,
  BarChart3,
  BookOpen,
  CheckSquare,
  LayoutDashboard,
  NotebookPen,
  Sparkles,
  X,
} from 'lucide-react';
import type { PageId } from '../types/learning';

interface SidebarProps {
  currentPage: PageId;
  onNavigate: (page: PageId) => void;
  onCloseMobile: () => void;
  isOpenMobile: boolean;
  lowDataMode: boolean;
}

const NAV_ITEMS: { id: PageId; label: string; Icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'Dashboard', Icon: LayoutDashboard },
  { id: 'tutor', label: 'AI Tutor', Icon: Sparkles },
  { id: 'concepts', label: 'Engineering Concepts', Icon: BookOpen },
  { id: 'notes', label: 'Smart Notes', Icon: NotebookPen },
  { id: 'quizzes', label: 'Practice Quizzes', Icon: CheckSquare },
  { id: 'progress', label: 'Learning Progress', Icon: BarChart3 },
  { id: 'accessibility', label: 'Accessibility Mode', Icon: Accessibility },
];

export function Sidebar({
  currentPage,
  onNavigate,
  onCloseMobile,
  isOpenMobile,
  lowDataMode,
}: SidebarProps) {
  return (
    <aside
      id="kb-sidebar-nav"
      className={`kb-sidebar ${isOpenMobile ? 'is-open' : ''}`}
      aria-label="Primary Sidebar Navigation"
    >
      <button
        type="button"
        className="kb-btn kb-btn-secondary kb-sidebar-close-btn"
        aria-label="Close sidebar menu"
        onClick={onCloseMobile}
      >
        <X size={16} aria-hidden="true" />
        <span>Close Menu</span>
      </button>

      <p className="kb-nav-label">Learning Workspace</p>
      <nav aria-label="Main Modules">
        <ul className="kb-nav-list">
          {NAV_ITEMS.map(({ id, label, Icon }) => {
            const active = currentPage === id;
            return (
              <li key={id}>
                <button
                  type="button"
                  className={`kb-nav-item ${active ? 'is-active' : ''}`}
                  aria-current={active ? 'page' : undefined}
                  onClick={() => onNavigate(id)}
                >
                  <Icon size={18} aria-hidden="true" />
                  <span>{label}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="kb-sidebar-footer">
        <strong style={{ color: 'var(--kb-orange-400)', display: 'block', marginBottom: '0.25rem' }}>
          Ryze Hacks 2026
        </strong>
        <span>
          Accessible Education • Local progress stays private in your browser.
        </span>
        {lowDataMode && (
          <div style={{ marginTop: '0.4rem', color: 'var(--kb-cream-100)', fontWeight: 700 }}>
            Low-Data Mode: Active
          </div>
        )}
      </div>
    </aside>
  );
}
