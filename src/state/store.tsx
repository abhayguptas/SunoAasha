import { useEffect, useReducer, type ReactNode } from 'react';
import { HEALTH_TIMEOUT_MS, TOAST_DURATION_MS } from '../lib/constants';
import { AppContext } from './context';
import { appReducer, createInitialState } from './reducer';

interface AppProviderProps {
  children: ReactNode;
}

export function AppProvider({ children }: AppProviderProps) {
  const [state, dispatch] = useReducer(appReducer, undefined, createInitialState);

  useEffect(() => {
    document.documentElement.lang = state.lang;
  }, [state.lang]);

  useEffect(() => {
    const handleOnline = () => {
      dispatch({ type: 'SET_OFFLINE', isOffline: false });
    };
    const handleOffline = () => {
      dispatch({ type: 'SET_OFFLINE', isOffline: true });
    };
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      controller.abort();
    }, HEALTH_TIMEOUT_MS);

    void fetch('/api/health', { signal: controller.signal })
      .then(async (res) => {
        if (!res.ok) {
          return { aiAvailable: false, sttAvailable: false, modelName: 'Sakhi Rules Engine' };
        }
        const data = (await res.json()) as {
          aiAvailable?: boolean;
          sttAvailable?: boolean;
          modelName?: string;
        };
        return {
          aiAvailable: Boolean(data.aiAvailable),
          sttAvailable: Boolean(data.sttAvailable),
          modelName: data.modelName ?? 'Sakhi Rules Engine',
        };
      })
      .catch(() => ({
        aiAvailable: false,
        sttAvailable: false,
        modelName: 'Sakhi Rules Engine',
      }))
      .then((result) => {
        if (active) {
          dispatch({
            type: 'SET_HEALTH',
            aiAvailable: result.aiAvailable,
            sttAvailable: result.sttAvailable,
            modelName: result.modelName,
          });
        }
      })
      .finally(() => {
        window.clearTimeout(timer);
      });

    return () => {
      active = false;
      window.clearTimeout(timer);
      controller.abort();
    };
  }, []);

  useEffect(() => {
    if (!state.toast) return;
    const timer = window.setTimeout(() => {
      dispatch({ type: 'SHOW_TOAST', message: null });
    }, TOAST_DURATION_MS);
    return () => {
      window.clearTimeout(timer);
    };
  }, [state.toast]);

  return <AppContext.Provider value={{ state, dispatch }}>{children}</AppContext.Provider>;
}
