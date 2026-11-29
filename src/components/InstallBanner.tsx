import { useEffect, useState } from 'react';
import { Download, X } from 'lucide-react';
import { t } from '../lib/i18n';
import { useAppState } from '../state/context';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

function isIosSafari(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent;
  const ios = /iPad|iPhone|iPod/.test(ua);
  const standalone =
    'standalone' in navigator && Boolean((navigator as { standalone?: boolean }).standalone);
  return ios && !standalone;
}

export function InstallBanner() {
  const { state } = useAppState();
  const copy = t(state.lang);
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [iosHint, setIosHint] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    setIosHint(isIosSafari());
    const handler = (event: Event) => {
      event.preventDefault();
      setDeferredPrompt(event as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => {
      window.removeEventListener('beforeinstallprompt', handler);
    };
  }, []);

  if (dismissed || (!deferredPrompt && !iosHint)) return null;

  const handleInstall = () => {
    if (!deferredPrompt) return;
    void deferredPrompt
      .prompt()
      .then(() => deferredPrompt.userChoice)
      .then(() => {
        setDeferredPrompt(null);
        setDismissed(true);
      });
  };

  return (
    <div className="civic-card flex items-center justify-between gap-3 px-4 py-2.5 text-[0.875rem]">
      <div className="flex items-center gap-2 text-[var(--ink)]">
        <Download
          aria-hidden="true"
          strokeWidth={1.75}
          className="h-4 w-4 shrink-0 text-[var(--teal)]"
        />
        <span>{deferredPrompt ? copy.install : copy.iosInstallHint}</span>
      </div>
      <div className="flex items-center gap-1">
        {deferredPrompt && (
          <button
            type="button"
            onClick={handleInstall}
            className="touch-target rounded-[10px] bg-[var(--teal)] px-3 py-1.5 text-[0.875rem] font-semibold text-[var(--teal-ink)] transition-colors duration-150 hover:bg-[var(--teal-hover)]"
          >
            {copy.install}
          </button>
        )}
        <button
          type="button"
          onClick={() => {
            setDismissed(true);
          }}
          aria-label={copy.dismiss}
          className="touch-target inline-flex items-center justify-center rounded-[10px] p-2 text-[var(--ink-muted)] transition-colors duration-150 hover:bg-[var(--mist)]"
        >
          <X aria-hidden="true" strokeWidth={1.75} className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
