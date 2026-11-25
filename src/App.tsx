import React, { useState, lazy, Suspense } from 'react';
import { TabId } from './lib/types';
import { NavBar } from './components/NavBar';
import { Dashboard } from './components/Dashboard';
import { SuspenseFallback } from './components/shared/SuspenseFallback';
import { useAccessibility } from './hooks/useAccessibility';
import styles from './App.module.css';

// Lazy-load secondary tabs to maintain < 75 kB gzipped entry bundle
const RoutineOptimizer = lazy(() =>
  import('./components/RoutineOptimizer').then((m) => ({ default: m.RoutineOptimizer }))
);
const TransitRouter = lazy(() =>
  import('./components/TransitRouter').then((m) => ({ default: m.TransitRouter }))
);
const IAQCenter = lazy(() =>
  import('./components/IAQCenter').then((m) => ({ default: m.IAQCenter }))
);
const CommunityHub = lazy(() =>
  import('./components/CommunityHub').then((m) => ({ default: m.CommunityHub }))
);

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabId>('dashboard');
  const { highContrast, toggleHighContrast } = useAccessibility();

  return (
    <>
      <a href="#main-content" className={styles.skipLink}>
        Skip to main content
      </a>

      <header className={styles.header}>
        <div className={styles.brandRow}>
          <div>
            <h1 className={styles.title}>PranaPulse AI</h1>
            <p className={styles.subtitle}>
              Hyperlocal Urban Air Quality Assistant & Inversion Telemetry Engine
            </p>
          </div>
        </div>
        <NavBar
          activeTab={activeTab}
          onTabChange={setActiveTab}
          highContrast={highContrast}
          onToggleHighContrast={toggleHighContrast}
        />
      </header>

      <main id="main-content" className={styles.mainContent}>
        {activeTab === 'dashboard' && <Dashboard />}

        <Suspense fallback={<SuspenseFallback />}>
          {activeTab === 'routine' && <RoutineOptimizer />}
          {activeTab === 'transit' && <TransitRouter />}
          {activeTab === 'iaq' && <IAQCenter />}
          {activeTab === 'community' && <CommunityHub />}
        </Suspense>
      </main>

      <footer className={styles.footer}>
        <div>PranaPulse AI • Hack2Skill PromptWars Challenge 6 • Urban Air Quality Assistant</div>
        <div style={{ fontSize: '0.75rem', marginTop: '0.25rem' }}>
          Zero-Trust Serverless • US EPA Breakpoint Standards • WCAG 2.2 AA Compliant
        </div>
      </footer>
    </>
  );
};
