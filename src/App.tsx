import { useState } from 'react';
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

  return (
    <div className={`app-shell app-shell-${activeSection}`}>
      <AppHeader activeSection={activeSection} onNavigate={navigate} />
      {activeSection === 'customer' && <CustomerSupport />}
      {activeSection === 'reviewer' && <ReviewerConsole />}
      {activeSection === 'evaluation' && <EvaluationPlaceholder />}
      <AppFooter />
    </div>
  );
}
