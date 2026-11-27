import { AlertTriangle, Check, Info, Sparkles } from 'lucide-react';
import { APP_VERSION } from '../../lib/constants';
import { t } from '../../lib/i18n';
import { useAppState } from '../../state/context';

export function AboutScreen() {
  const { state } = useAppState();
  const copy = t(state.lang);

  return (
    <section className="mx-auto max-w-[720px] space-y-6">
      <h1 className="text-[1.75rem] font-bold sm:text-[2rem]">{copy.aboutTitle}</h1>

      <div className="rounded-[24px] border border-[var(--line)] bg-[var(--surface)] p-5 shadow-xs">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--teal-soft)] text-[var(--teal)]">
            <Sparkles aria-hidden="true" className="h-5 w-5" />
          </span>
          <h2 className="text-[1.125rem] font-bold">{copy.aboutSections.personaTitle}</h2>
        </div>
        <p className="mt-3 text-[1rem] text-[var(--ink)]">{copy.aboutSections.personaBody}</p>
        <div className="mt-3 flex flex-wrap gap-2 text-[0.875rem]">
          <span className="rounded-full bg-[var(--teal-soft)] px-3 py-1 font-semibold text-[var(--teal)]">
            {copy.personaLabel}: {copy.aiName}
          </span>
          <span className="rounded-full border border-[var(--line)] bg-[var(--paper)] px-3 py-1 font-semibold text-[var(--ink)]">
            {copy.modelLabel}: {state.modelName}
          </span>
        </div>
      </div>

      <div className="rounded-[24px] border border-[var(--line)] bg-[var(--surface)] p-5 shadow-xs">
        <h2 className="text-[1.125rem] font-bold">{copy.aboutSections.howItWorksTitle}</h2>
        <ol className="mt-3 space-y-2.5 text-[1rem]">
          {copy.howItWorksSteps.map((step, index) => (
            <li key={index} className="flex items-start gap-2.5">
              <Check aria-hidden="true" className="mt-1 h-4 w-4 shrink-0 text-[var(--teal)]" />
              <span>{step}</span>
            </li>
          ))}
        </ol>
      </div>

      <div className="divide-y divide-[var(--line)] overflow-hidden rounded-[22px] border border-[var(--line)] bg-[var(--surface)] shadow-xs">
        <div className="p-5">
          <h2 className="flex items-center gap-2 text-[1.125rem] font-bold">
            <AlertTriangle aria-hidden="true" className="h-5 w-5 text-[var(--alert)]" />
            <span>{copy.aboutSections.privacyTitle}</span>
          </h2>
          <p className="mt-2 text-[1rem]">{copy.noDataSaved}</p>
          <p className="mt-1 text-[1rem] font-semibold text-[var(--alert)]">
            {copy.noMedicalAdvice}
          </p>
        </div>

        <div className="p-5">
          <h2 className="text-[1.125rem] font-bold">{copy.aboutSections.sourcesTitle}</h2>
          <p className="mt-2 text-[1rem]">{copy.aboutSections.sourcesBody}</p>
          <p className="mt-1 text-[0.9375rem] text-[var(--ink-muted)]">{copy.scheduleNotice}</p>
        </div>

        <div className="p-5">
          <h2 className="flex items-center gap-2 text-[1.125rem] font-bold">
            <Info aria-hidden="true" className="h-5 w-5 text-[var(--teal)]" />
            <span>{copy.aboutSections.limitsTitle}</span>
          </h2>
          <ul className="mt-2 list-disc space-y-1.5 ps-5 text-[0.9375rem] text-[var(--ink-muted)]">
            {copy.aboutSections.limitsItems.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 bg-[var(--paper)] px-5 py-4 text-[0.875rem] text-[var(--ink-muted)]">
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
