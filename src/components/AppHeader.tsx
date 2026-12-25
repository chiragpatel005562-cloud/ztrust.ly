import type { ReactNode } from 'react';

type AppSection = 'customer' | 'reviewer' | 'evaluation';

type AppHeaderProps = {
  activeSection: AppSection;
  onNavigate: (section: AppSection) => void;
};

const sections: { id: AppSection; label: string }[] = [
  { id: 'customer', label: 'Customer Support' },
  { id: 'reviewer', label: 'Reviewer Console' },
  { id: 'evaluation', label: 'Evaluation' },
];

export function AppHeader({ activeSection, onNavigate }: AppHeaderProps): ReactNode {
  return (
    <header className="app-header">
      <div className="header-inner">
        <button className="brand-lockup" type="button" onClick={() => onNavigate('customer')} aria-label="Open customer support">
          <span className="logo-placeholder">logo</span>
          <span className="brand-title">Resolution &amp; Trust</span>
        </button>
        <nav className="primary-nav" aria-label="Primary navigation">
          {sections.map((section) => (
            <button
              className={`nav-link ${activeSection === section.id ? 'nav-link-active' : ''}`}
              type="button"
              key={section.id}
              onClick={() => onNavigate(section.id)}
              aria-current={activeSection === section.id ? 'page' : undefined}
            >
              {section.label}
            </button>
          ))}
        </nav>
        <div className="header-meta" aria-label="Language and role">
          <span>EN</span>
          <span className="meta-divider">|</span>
          <span>हि</span>
          {activeSection === 'reviewer' && <span className="role-pill">Reviewer</span>}
        </div>
      </div>
    </header>
  );
}
