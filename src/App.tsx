import { useEffect } from 'react';
import { BottomNav } from './components/BottomNav';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
import { InstallBanner } from './components/InstallBanner';
import { Toast } from './components/Toast';
import { AboutScreen } from './features/about/AboutScreen';
import { SpeakScreen } from './features/speak/SpeakScreen';
import { TodayScreen } from './features/today/TodayScreen';
import { t } from './lib/i18n';
import { useAppState } from './state/context';
import { AppProvider } from './state/store';

function AppShell() {
  const { state } = useAppState();
  const copy = t(state.lang);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [state.activeTab]);

  return (
    <div className="flex min-h-[100dvh] flex-col bg-[var(--paper)] text-[var(--ink)]">
      <a href="#main-content" className="skip-link visually-hidden">
        {copy.skipToContent}
      </a>
      <Header />
      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto w-full max-w-[1120px] flex-1 px-4 pt-5 pb-8 sm:px-6 lg:pb-10"
      >
        {state.activeTab === 'speak' && <SpeakScreen />}
        {state.activeTab === 'today' && <TodayScreen />}
        {state.activeTab === 'about' && <AboutScreen />}
      </main>
      <aside className="mx-auto w-full max-w-[1120px] px-4 pb-3 empty:hidden sm:px-6">
        <InstallBanner />
      </aside>
      <footer className="border-t border-[var(--line)] bg-[var(--paper)] px-4 py-3 pb-[88px] text-center text-[0.8125rem] text-[var(--ink-muted)] lg:pb-4">
        <details className="mx-auto max-w-[720px]">
          <summary className="inline-flex min-h-[48px] cursor-pointer items-center justify-center rounded-[10px] px-3 font-medium text-[var(--ink-muted)] hover:text-[var(--ink)]">
            {copy.aboutTitle}
          </summary>
          <div className="mt-1 space-y-1 pb-2 text-[0.875rem] text-[var(--ink-muted)]">
            <p className="mx-auto">{copy.noMedicalAdvice}</p>
            <p className="mx-auto">{copy.noDataSaved}</p>
          </div>
        </details>
      </footer>
      <BottomNav />
      <Toast />
    </div>
  );
}

export function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <AppShell />
      </AppProvider>
    </ErrorBoundary>
  );
}
