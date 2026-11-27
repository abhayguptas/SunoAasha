import { t } from '../../lib/i18n';
import { useAppState } from '../../state/context';

export function HowItWorksCard() {
  const { state } = useAppState();
  const copy = t(state.lang);

  return (
    <section aria-labelledby="how-it-works-heading" className="space-y-3 text-start">
      <h2 id="how-it-works-heading" className="px-1 text-[1.0625rem] font-bold text-[var(--ink)]">
        {copy.howItWorksTitle}
      </h2>
      <ol className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {copy.howItWorksSteps.map((step, index) => (
          <li
            key={index}
            className="flex items-start gap-3 rounded-[var(--radius-input)] border border-[var(--line)] bg-[var(--surface)] p-4 shadow-xs"
          >
            <span
              aria-hidden="true"
              className="tabular-nums inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--teal-soft)] text-[0.8125rem] font-bold text-[var(--teal)]"
            >
              0{index + 1}
            </span>
            <span className="text-[0.9375rem] leading-snug text-[var(--ink)]">{step}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
