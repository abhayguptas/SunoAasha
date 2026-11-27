import { Check } from 'lucide-react';
import { useAppState } from '../state/context';

export function Toast() {
  const { state } = useAppState();

  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="pointer-events-none fixed inset-x-0 bottom-[calc(var(--nav-height)+1rem)] z-50 flex justify-center px-4 lg:bottom-6"
    >
      {state.toast && (
        <div className="inline-flex items-center gap-2 rounded-full bg-[var(--ink)] px-4 py-2.5 text-[0.9375rem] font-semibold text-[var(--paper)]">
          <Check aria-hidden="true" className="h-4 w-4 text-[var(--voice)]" />
          <span>{state.toast}</span>
        </div>
      )}
    </div>
  );
}
