import { AlertTriangle, Check, HeartPulse, Info } from 'lucide-react';
import { APP_VERSION } from '../../lib/constants';
import { t } from '../../lib/i18n';
import { useAppState } from '../../state/context';

export function AboutScreen() {
  const { state } = useAppState();
  const copy = t(state.lang);

  return (
    <section className="mx-auto max-w-[720px] space-y-6">
      <h1 className="text-[1.75rem] font-bold sm:text-[2rem]">{copy.aboutTitle}</h1>

      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_8px_rgba(0,0,0,0.02)]">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
            <HeartPulse aria-hidden="true" className="h-5 w-5" />
          </span>
          <h2 className="text-[1.125rem] font-bold text-slate-900">
            {copy.aboutSections.personaTitle}
          </h2>
        </div>
        <p className="mt-3 text-[1rem] text-slate-700">{copy.aboutSections.personaBody}</p>
        <div className="mt-3 flex flex-wrap gap-2 text-[0.875rem]">
          <span className="rounded-full bg-purple-50 px-3 py-1 font-semibold text-purple-700">
            {copy.personaLabel}: {copy.aiName}
          </span>
          <span className="rounded-full border border-slate-200/80 bg-slate-50 px-3 py-1 font-semibold text-slate-700">
            {copy.modelLabel}: {state.modelName}
          </span>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_8px_rgba(0,0,0,0.02)]">
        <h2 className="text-[1.125rem] font-bold text-slate-900">
          {copy.aboutSections.howItWorksTitle}
        </h2>
        <ol className="mt-3 space-y-2.5 text-[1rem]">
          {copy.howItWorksSteps.map((step, index) => (
            <li key={index} className="flex items-start gap-2.5">
              <Check aria-hidden="true" className="mt-1 h-4 w-4 shrink-0 text-purple-600" />
              <span className="text-slate-700">{step}</span>
            </li>
          ))}
        </ol>
      </div>

      <div className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_2px_8px_rgba(0,0,0,0.02)]">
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
