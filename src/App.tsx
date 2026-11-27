import { BottomNav } from './components/BottomNav';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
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

  return (
    <div className="flex min-h-[100dvh] flex-col bg-[var(--paper)] text-[var(--ink)]">
      <a href="#main-content" className="skip-link visually-hidden">
        {copy.skipToContent}
      </a>
      <Header />
      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto w-full max-w-[1120px] flex-1 px-4 pt-6 pb-[calc(var(--nav-height)+2rem)] sm:px-6 lg:pb-10"
      >
        {state.activeTab === 'speak' && <SpeakScreen />}
        {state.activeTab === 'today' && <TodayScreen />}
        {state.activeTab === 'about' && <AboutScreen />}
      </main>
      <footer className="border-t border-[var(--line)] bg-[var(--paper)] px-4 py-4 pb-[calc(var(--nav-height)+1rem)] text-center text-[0.875rem] text-[var(--ink-muted)] lg:pb-4">
        <div className="mx-auto flex max-w-[1120px] flex-col items-center gap-1 sm:flex-row sm:justify-between">
          <span>{copy.noMedicalAdvice}</span>
          <span>{copy.noDataSaved}</span>
        </div>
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
