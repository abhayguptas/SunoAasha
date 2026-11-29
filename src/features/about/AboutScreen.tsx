import { AlertTriangle, BookOpen, HeartPulse, Info, ShieldCheck } from 'lucide-react';
import { APP_VERSION } from '../../lib/constants';
import { t } from '../../lib/i18n';
import { useAppState } from '../../state/context';

export function AboutScreen() {
  const { state } = useAppState();
  const copy = t(state.lang);

  return (
    <section className="mx-auto max-w-[720px] space-y-5">
      <h1 className="text-[1.625rem] font-bold text-[var(--ink)] sm:text-[1.875rem]">
        {copy.aboutTitle}
      </h1>

      <div className="civic-card p-5">
        <div className="flex items-center gap-2.5">
          <HeartPulse
            aria-hidden="true"
            strokeWidth={1.75}
            className="h-5 w-5 shrink-0 text-[var(--teal)]"
          />
          <h2 className="text-[1.125rem] font-bold text-[var(--ink)]">
            {copy.aboutSections.personaTitle}
          </h2>
        </div>
        <p className="mt-2.5 text-[1rem] text-[var(--ink-muted)]">
          {copy.aboutSections.personaBody}
        </p>
      </div>

      <div className="civic-card p-5">
        <div className="flex items-center gap-2.5">
          <BookOpen
            aria-hidden="true"
            strokeWidth={1.75}
            className="h-5 w-5 shrink-0 text-[var(--teal)]"
          />
          <h2 className="text-[1.125rem] font-bold text-[var(--ink)]">
            {copy.aboutSections.howItWorksTitle}
          </h2>
        </div>
        <ol className="mt-3.5 space-y-3 text-[1rem]">
          {copy.howItWorksSteps.map((step, index) => (
            <li key={index} className="flex items-start gap-3">
              <span
                aria-hidden="true"
                className="tabular-nums inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-[8px] bg-[var(--teal-soft)] text-[0.8125rem] font-bold text-[var(--teal)]"
              >
                0{index + 1}
              </span>
              <span className="pt-0.5 text-[var(--ink)]">{step}</span>
            </li>
          ))}
        </ol>
      </div>

      <div className="civic-card divide-y divide-[var(--line)] overflow-hidden">
        <div className="border-l-[3px] border-l-[var(--alert)] p-5">
          <h2 className="flex items-center gap-2 text-[1.125rem] font-bold text-[var(--ink)]">
            <ShieldCheck
              aria-hidden="true"
              strokeWidth={1.75}
              className="h-5 w-5 shrink-0 text-[var(--teal)]"
            />
            <span>{copy.aboutSections.privacyTitle}</span>
          </h2>
          <p className="mt-2 text-[1rem] text-[var(--ink)]">{copy.noDataSaved}</p>
          <p className="mt-2 flex items-start gap-2 text-[1rem] font-semibold text-[var(--alert)]">
            <AlertTriangle
              aria-hidden="true"
              strokeWidth={1.75}
              className="mt-1 h-4 w-4 shrink-0"
            />
            <span>{copy.noMedicalAdvice}</span>
          </p>
        </div>

        <div className="p-5">
          <h2 className="text-[1.125rem] font-bold text-[var(--ink)]">
            {copy.aboutSections.sourcesTitle}
          </h2>
          <p className="mt-2 text-[1rem] text-[var(--ink)]">{copy.aboutSections.sourcesBody}</p>
          <p className="mt-1 text-[0.9375rem] text-[var(--ink-muted)]">{copy.scheduleNotice}</p>
        </div>

        <div className="p-5">
          <h2 className="flex items-center gap-2 text-[1.125rem] font-bold text-[var(--ink)]">
            <Info
              aria-hidden="true"
              strokeWidth={1.75}
              className="h-5 w-5 shrink-0 text-[var(--teal)]"
            />
            <span>{copy.aboutSections.limitsTitle}</span>
          </h2>
          <ul className="mt-2 list-disc space-y-1.5 ps-5 text-[0.9375rem] text-[var(--ink-muted)]">
            {copy.aboutSections.limitsItems.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        </div>

        <div className="tabular-nums flex flex-wrap items-center justify-between gap-2 bg-[var(--paper)] px-5 py-4 text-[0.875rem] text-[var(--ink-muted)]">
          <span>
            {copy.aboutSections.versionLabel}: {APP_VERSION}
          </span>
          <span>
            {copy.aboutSections.creditsLabel}: {copy.aboutSections.creditsValue}
          </span>
        </div>
      </div>
    </section>
  );
}
