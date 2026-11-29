import { Baby, CalendarCheck, ClipboardCheck, Scale } from 'lucide-react';
import { DEMO_UTTERANCES } from '../../data/demoUtterances';
import { t } from '../../lib/i18n';
import { useAppState } from '../../state/context';

interface QuickScenariosGridProps {
  onSelectSample: (sample: string, seedToday: boolean) => void;
}

const SAMPLE_ICONS = [Baby, CalendarCheck, Scale, ClipboardCheck] as const;

export function QuickScenariosGrid({ onSelectSample }: QuickScenariosGridProps) {
  const { state } = useAppState();
  const copy = t(state.lang);

  return (
    <div className="mt-1 w-full space-y-2.5 border-t border-[var(--line)] pt-4 text-start">
      <p className="text-[0.875rem] font-semibold text-[var(--ink-muted)]">
        {copy.demoSamplesLabel}
      </p>
      <div className="grid grid-cols-2 gap-2.5">
        {DEMO_UTTERANCES.map((sample, index) => {
          const Icon = SAMPLE_ICONS[index] ?? Baby;
          return (
            <button
              key={index}
              type="button"
              onClick={() => {
                onSelectSample(sample, index === 0);
              }}
              className="touch-target flex min-h-[48px] items-center gap-2.5 rounded-[12px] border border-[var(--line)] bg-[var(--surface)] px-3.5 py-3 text-start shadow-[0_1px_2px_rgba(20,24,22,0.04)] transition-colors duration-150 hover:border-[var(--teal)]"
            >
              <Icon
                aria-hidden="true"
                strokeWidth={1.75}
                className="h-4 w-4 shrink-0 text-[var(--teal)]"
              />
              <span className="min-w-0 text-[0.9375rem] font-semibold text-[var(--ink)]">
                <span className="tabular-nums text-[var(--ink-muted)]">0{index + 1}</span>
                {' • '}
                <span className="break-words">{copy.demoLabels[index]}</span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
