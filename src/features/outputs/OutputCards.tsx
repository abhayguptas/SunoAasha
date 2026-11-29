import type { ReactNode } from 'react';
import { Check, ClipboardList, Copy, FileText } from 'lucide-react';
import { t } from '../../lib/i18n';
import type { FollowUp, Lang, VisitRecord } from '../../types';
import { AppEntryRows } from './AppEntryRows';
import { WhatsAppOutputCard } from './WhatsAppOutputCard';
import { buildAppEntryText, buildRegisterLine, buildWhatsAppMessage } from './templates';

export type OutputCardKey = 'app' | 'register' | 'whatsapp';

interface OutputCardsProps {
  record: VisitRecord;
  nextVisit: FollowUp | undefined;
  todayIso: string;
  lang: Lang;
  copiedKey: OutputCardKey | null;
  onCopy: (key: OutputCardKey, text: string) => void;
  onShareWhatsApp: (text: string) => void;
}

function CopyCardHeader({
  icon,
  title,
  subtitle,
  action,
}: {
  icon: ReactNode;
  title: string;
  subtitle: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
      <div className="flex items-center gap-2">
        {icon}
        <div>
          <h3 className="text-[1.0625rem] font-bold text-[var(--ink)]">{title}</h3>
          <p className="text-[0.8125rem] text-[var(--ink-muted)]">{subtitle}</p>
        </div>
      </div>
      {action}
    </div>
  );
}

export function OutputCards({
  record,
  nextVisit,
  todayIso,
  lang,
  copiedKey,
  onCopy,
  onShareWhatsApp,
}: OutputCardsProps) {
  const copy = t(lang);
  const appEntryText = buildAppEntryText(record, todayIso, lang);
  const registerLineText = buildRegisterLine(record, nextVisit, todayIso, lang);
  const whatsAppText = buildWhatsAppMessage(record, nextVisit, todayIso, lang);

  const renderCopyBtn = (key: OutputCardKey, text: string) => (
    <button
      type="button"
      onClick={() => {
        onCopy(key, text);
      }}
      className="touch-target inline-flex min-h-[48px] shrink-0 items-center justify-center gap-1.5 rounded-[10px] border border-[var(--line-strong)] bg-[var(--surface)] px-3.5 py-2 text-[0.9375rem] font-semibold text-[var(--teal)] transition-colors duration-150 hover:border-[var(--teal)] hover:bg-[var(--teal-soft)]/50"
    >
      {copiedKey === key ? (
        <Check aria-hidden="true" strokeWidth={1.75} className="h-4 w-4" />
      ) : (
        <Copy aria-hidden="true" strokeWidth={1.75} className="h-4 w-4" />
      )}
      <span>{copiedKey === key ? copy.copied : copy.copy}</span>
    </button>
  );

  return (
    <div className="space-y-4">
      <article className="civic-card p-4 sm:p-5">
        <CopyCardHeader
          icon={
            <ClipboardList
              aria-hidden="true"
              strokeWidth={1.75}
              className="h-5 w-5 text-[var(--teal)]"
            />
          }
          title={copy.outputCards.appEntryTitle}
          subtitle={copy.outputCards.appEntrySubtitle}
          action={renderCopyBtn('app', appEntryText)}
        />
        <AppEntryRows record={record} todayIso={todayIso} lang={lang} />
      </article>

      <article className="civic-card border-l-[3px] border-l-[var(--teal)] p-4 sm:p-5">
        <CopyCardHeader
          icon={
            <FileText
              aria-hidden="true"
              strokeWidth={1.75}
              className="h-5 w-5 text-[var(--teal)]"
            />
          }
          title={copy.outputCards.registerTitle}
          subtitle={copy.outputCards.registerSubtitle}
          action={renderCopyBtn('register', registerLineText)}
        />
        <p className="tabular-nums rounded-[10px] border border-[var(--line)] bg-[var(--paper)] px-3.5 py-3 text-[0.9375rem] leading-relaxed font-medium break-words text-[var(--ink)]">
          {registerLineText}
        </p>
      </article>

      <WhatsAppOutputCard
        lang={lang}
        text={whatsAppText}
        copied={copiedKey === 'whatsapp'}
        onCopy={() => {
          onCopy('whatsapp', whatsAppText);
        }}
        onShare={() => {
          onShareWhatsApp(whatsAppText);
        }}
      />
    </div>
  );
}
