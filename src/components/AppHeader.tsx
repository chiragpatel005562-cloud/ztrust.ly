import type { ReactNode } from 'react';

type AppSection = 'reviewer' | 'customer';
type AppHeaderProps = {
  activeSection: AppSection;
  onNavigate: (section: AppSection) => void;
};

export function AppHeader({ activeSection, onNavigate }: AppHeaderProps): ReactNode {
  return (
    <header className="app-header">
      <div className="header-inner">
        <button className="brand-lockup" type="button" onClick={() => onNavigate('customer')} aria-label="Open customer support">
          <span className="brand-word brand-word-desktop">Zomato</span>
          <span className="brand-caption">Support · Trust &amp; Resolution</span>
        </button>
        <nav className="primary-nav" aria-label="Case study views">
          <button className="nav-link" type="button" onClick={() => onNavigate('customer')}>← Customer Support</button>
          <button className="nav-link nav-link-active" type="button" onClick={() => onNavigate('reviewer')} aria-current={activeSection==='reviewer'?'page':undefined}>Reviewer Console</button>
        </nav>
        <div className="header-meta"><span className="role-pill">Reviewer</span></div>
      </div>
    </header>
  );
}
