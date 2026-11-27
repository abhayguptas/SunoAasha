import { useState } from 'react';
import { CalendarClock, Check, Copy, Share2 } from 'lucide-react';
import { Button } from '../../components/Button';
import { Tabs } from '../../components/Tabs';
import { getUpcomingPreview } from '../../domain/asha/followups';
import { copyText } from '../../lib/clipboard';
import { MS_PER_SECOND } from '../../lib/constants';
import { formatDisplayDate, getTodayIso } from '../../lib/dates';
import { t } from '../../lib/i18n';
import { useAppState } from '../../state/context';
import type { FollowUp, VisitRecord } from '../../types';
import { buildAppEntryText, buildRegisterLine, buildWhatsAppMessage } from './templates';

type OutputTabId = 'app' | 'register' | 'whatsapp';

interface OutputsTabsProps {
  record: VisitRecord;
  followUps: FollowUp[];
  onAddAnother: () => void;
}

export function OutputsTabs({ record, followUps, onAddAnother }: OutputsTabsProps) {
  const { state, dispatch } = useAppState();
  const copy = t(state.lang);
  const todayIso = getTodayIso();
  const [activeTab, setActiveTab] = useState<OutputTabId>('whatsapp');
  const [copiedTab, setCopiedTab] = useState<OutputTabId | null>(null);

  const upcoming = getUpcomingPreview(followUps, todayIso);
  const nextVisit = upcoming[0];

  const tabOutputs: Record<OutputTabId, string> = {
    app: buildAppEntryText(record, todayIso, state.lang),
    register: buildRegisterLine(record, nextVisit, todayIso, state.lang),
    whatsapp: buildWhatsAppMessage(record, nextVisit, todayIso, state.lang),
  };

  const currentText = tabOutputs[activeTab];
  const elapsedSec =
    record.confirmedAt && record.startedAt
      ? Math.max(1, Math.round((record.confirmedAt - record.startedAt) / MS_PER_SECOND))
      : null;

  const handleCopy = () => {
    void copyText(currentText).then((ok) => {
      if (ok) {
        setCopiedTab(activeTab);
        dispatch({ type: 'SHOW_TOAST', message: copy.copied });
      } else {
        dispatch({ type: 'SHOW_TOAST', message: copy.copyFailed });
      }
    });
  };

  const handleShare = () => {
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      void navigator.share({ text: currentText }).catch(() => {
        // User cancelled share sheet; keep current outputs open.
      });
      return;
    }
    window.open(
      `https://wa.me/?text=${encodeURIComponent(currentText)}`,
      '_blank',
      'noopener,noreferrer',
    );
  };

  return (
    <section className="sheet-enter w-full space-y-5 rounded-t-[var(--radius-sheet)] rounded-b-[var(--radius-input)] border border-[var(--line)] bg-[var(--surface)] p-5 text-start shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 font-bold text-[var(--ok)]">
          <Check aria-hidden="true" className="h-5 w-5" />
          <span>{record.householdName}</span>
        </span>
        {elapsedSec !== null && (
          <span className="tabular-nums rounded-full bg-[var(--mist)] px-3 py-1 text-[0.8125rem] font-semibold text-[var(--ink-muted)]">
            {copy.timeToConfirmLabel}: {elapsedSec} {copy.secondsShort}
          </span>
        )}
      </div>

      <Tabs
        ariaLabel={copy.tabs.appEntry}
        activeId={activeTab}
        onChange={setActiveTab}
        items={[
          { id: 'app', label: copy.tabs.appEntry },
          { id: 'register', label: copy.tabs.register },
          { id: 'whatsapp', label: copy.tabs.whatsapp },
        ]}
      />

      <div
        role="tabpanel"
        id={`panel-${activeTab}`}
        aria-labelledby={`tab-${activeTab}`}
        className="space-y-4"
      >
        <pre className="whitespace-pre-wrap break-words rounded-[var(--radius-input)] border border-[var(--line)] bg-[var(--paper)] p-4 font-sans text-[1rem] leading-relaxed text-[var(--ink)]">
          {currentText}
        </pre>

        <div className="flex flex-wrap gap-3">
          <Button
            variant="primary"
            className="flex-1"
            icon={
              copiedTab === activeTab ? (
                <Check aria-hidden="true" className="h-4 w-4" />
              ) : (
                <Copy aria-hidden="true" className="h-4 w-4" />
              )
            }
            onClick={handleCopy}
          >
            {copiedTab === activeTab ? copy.copied : copy.copy}
          </Button>
          {activeTab === 'whatsapp' && (
            <Button
              variant="secondary"
              className="flex-1"
              icon={<Share2 aria-hidden="true" className="h-4 w-4" />}
              onClick={handleShare}
            >
              {copy.share}
            </Button>
          )}
        </div>
      </div>

      {upcoming.length > 0 && (
        <div className="border-t border-[var(--line)] pt-4">
          <h3 className="flex items-center gap-2 text-[1rem] font-bold">
            <CalendarClock aria-hidden="true" className="h-4 w-4 text-[var(--teal)]" />
            <span>{copy.nextVisitsHeading}</span>
          </h3>
          <ul className="mt-2 space-y-1.5 text-[0.9375rem]">
            {upcoming.map((item) => (
              <li key={item.id} className="flex items-center justify-between gap-3">
                <span>{item.label}</span>
                <span className="shrink-0 font-semibold text-[var(--teal)]">
                  {formatDisplayDate(item.dueDate, state.lang)}
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-[0.875rem] text-[var(--ink-muted)]">{copy.scheduleNotice}</p>
        </div>
      )}

      <Button variant="secondary" className="w-full" onClick={onAddAnother}>
        {copy.addAnotherVisit}
      </Button>
    </section>
  );
}
