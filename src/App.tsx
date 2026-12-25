import { useState, type ReactNode } from 'react';
import { AppFooter } from './components/AppFooter';
import { AppHeader } from './components/AppHeader';
import { CustomerSupport } from './components/CustomerSupport';
import { EvaluationPlaceholder } from './components/EvaluationPlaceholder';
import { ReviewerConsole } from './components/ReviewerConsole';

type AppSection = 'customer' | 'reviewer' | 'evaluation';

function initialSection(): AppSection {
  if (window.location.pathname.startsWith('/reviewer')) return 'reviewer';
  if (window.location.pathname.startsWith('/eval')) return 'evaluation';
  return 'customer';
}

export default function App() {
  const [activeSection, setActiveSection] = useState<AppSection>(initialSection);
  const navigate = (section: AppSection) => {
    const path = section === 'customer' ? '/' : section === 'reviewer' ? '/reviewer' : '/eval';
    window.history.pushState({}, '', path);
    setActiveSection(section);
  };

  if (activeSection === 'customer') {
    return (
      <div className="app-shell app-shell-customer">
        <div className="customer-stage">
          <div className="mobile-frame">
            <header className="mobile-header">
              <div className="mobile-brand">
                <span className="brand-word">Zomato</span>
                <span className="brand-caption">Resolution &amp; Trust · independent case study</span>
              </div>
              <div className="mobile-lang" aria-label="Language selector">
                <span>EN</span>
                <span className="meta-divider">|</span>
                <span>हि</span>
              </div>
            </header>
            <CustomerSupport />
            <AppFooter />
          </div>
          <nav className="stage-nav" aria-label="Case study views">
            <span className="stage-nav-label">Case study views</span>
            <button type="button" onClick={() => navigate('customer')} aria-current="page">Customer Support</button>
            <button type="button" onClick={() => navigate('reviewer')}>Reviewer Console</button>
            <button type="button" onClick={() => navigate('evaluation')}>Evaluation</button>
          </nav>
        </div>
      </div>
    );
  }

  return (
    <div className={`app-shell app-shell-${activeSection}`}>
      <AppHeader activeSection={activeSection} onNavigate={navigate} />
      {activeSection === 'reviewer' ? <ReviewerConsole /> : <EvaluationPlaceholder />}
      <AppFooter />
    </div>
  );
}
