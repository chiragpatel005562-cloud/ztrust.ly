import { useState, type ReactNode } from 'react';
import { tr, type UiLanguage } from './engine/language';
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
  const [language,setLanguage]=useState<UiLanguage>(()=>{try{return sessionStorage.getItem('ztrust.language')==='hi'?'hi':'en';}catch{return 'en';}});
  const changeLanguage=(l:UiLanguage)=>{setLanguage(l);try{sessionStorage.setItem('ztrust.language',l);}catch{}};
  const t=(str:string)=>tr(str,language);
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
                <span className="brand-caption">{t('Resolution & Trust · independent case study')}</span>
              </div>
              <div className="mobile-lang" aria-label="Language selector">
                <button type="button" aria-pressed={language==='en'} onClick={()=>changeLanguage('en')} style={{border:0,background:'transparent',cursor:'pointer',fontWeight:language==='en'?800:400,color:'inherit'}}>EN</button>
                <span className="meta-divider">|</span>
                <button type="button" aria-pressed={language==='hi'} onClick={()=>changeLanguage('hi')} style={{border:0,background:'transparent',cursor:'pointer',fontWeight:language==='hi'?800:400,color:'inherit'}}>हिं</button>
              </div>
            </header>
            <CustomerSupport language={language} />
            <footer className="app-footer">{t('Independent concept. Not affiliated with Zomato. Simulated data.')}</footer>
          </div>
          <nav className="stage-nav" aria-label="Case study views">
            <span className="stage-nav-label">{t('Case study views')}</span>
            <button type="button" onClick={() => navigate('customer')} aria-current="page">{t('Customer Support')}</button>
            <button type="button" onClick={() => navigate('reviewer')}>{t('Reviewer Console')}</button>
            <button type="button" onClick={() => navigate('evaluation')}>{t('Evaluation')}</button>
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
