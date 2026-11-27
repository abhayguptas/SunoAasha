import { Check } from 'lucide-react';
import { t } from '../../lib/i18n';
import { useAppState } from '../../state/context';

export function HowItWorksCard() {
  const { state } = useAppState();
  const copy = t(state.lang);

  return (
    <section
      aria-labelledby="how-it-works-heading"
      className="rounded-[var(--radius-sheet)] border border-[var(--line)] bg-[var(--mist)] p-5 text-start"
    >
      <h2 id="how-it-works-heading" className="text-[1.125rem] font-bold">
        {copy.howItWorksTitle}
      </h2>
      <ol className="mt-3 space-y-2 text-[1rem]">
        {copy.howItWorksSteps.map((step, index) => (
          <li key={index} className="flex items-start gap-2.5">
            <Check aria-hidden="true" className="mt-1 h-4 w-4 shrink-0 text-[var(--teal)]" />
            <span>{step}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
