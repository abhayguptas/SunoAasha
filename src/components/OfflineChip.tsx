import { WifiOff } from 'lucide-react';
import { t } from '../lib/i18n';
import { useAppState } from '../state/context';

export function OfflineChip() {
  const { state } = useAppState();
  if (!state.isOffline) return null;

  const copy = t(state.lang);
  return (
    <div
      role="status"
      className="inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--mist)] px-3 py-1.5 text-[0.875rem] font-semibold text-[var(--ink)]"
    >
      <WifiOff aria-hidden="true" className="h-4 w-4 text-[var(--alert)]" />
      <span>{copy.offline}</span>
    </div>
  );
}
