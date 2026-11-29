import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { t } from '../lib/i18n';
import { DEFAULT_LANG } from '../lib/constants';
import type { Lang } from '../types';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

function getDocumentLang(): Lang {
  if (typeof document !== 'undefined' && document.documentElement.lang === 'en') {
    return 'en';
  }
  return DEFAULT_LANG;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Keep error handling local without persisting or logging user data.
  }

  handleReset = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      const copy = t(getDocumentLang());
      return (
        <main className="mx-auto flex min-h-[100dvh] max-w-[480px] flex-col items-center justify-center gap-4 px-6 text-center">
          <AlertTriangle
            aria-hidden="true"
            strokeWidth={1.75}
            className="h-10 w-10 text-[var(--alert)]"
          />
          <h1 className="text-[1.375rem] font-bold">{copy.errorTitle}</h1>
          <p className="text-[1rem] text-[var(--ink-muted)]">{copy.errorBody}</p>
          <button
            type="button"
            onClick={this.handleReset}
            className="touch-target inline-flex items-center gap-2 rounded-[var(--radius-btn)] bg-[var(--teal)] px-5 py-3 font-semibold text-[var(--teal-ink)] hover:bg-[var(--teal-hover)]"
          >
            <RefreshCw aria-hidden="true" strokeWidth={1.75} className="h-5 w-5" />
            <span>{copy.errorReload}</span>
          </button>
        </main>
      );
    }

    return this.props.children;
  }
}
