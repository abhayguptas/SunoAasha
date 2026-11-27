import { t } from '../../lib/i18n';
import { useAppState } from '../../state/context';

export function HowItWorksCard() {
  const { state } = useAppState();
  const copy = t(state.lang);

  return (
    <section aria-labelledby="how-it-works-heading" className="space-y-3 text-start">
      <h2 id="how-it-works-heading" className="px-1 text-[1.0625rem] font-semibold text-slate-800">
        {copy.howItWorksTitle}
      </h2>
      <ol className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {copy.howItWorksSteps.map((step, index) => (
          <li
            key={index}
            className="flex items-start gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_2px_8px_rgba(0,0,0,0.02)]"
          >
            <span
              aria-hidden="true"
              className="tabular-nums inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-purple-50 text-[0.8125rem] font-bold text-purple-600"
            >
              0{index + 1}
            </span>
            <span className="text-[0.875rem] leading-snug text-slate-700">{step}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
