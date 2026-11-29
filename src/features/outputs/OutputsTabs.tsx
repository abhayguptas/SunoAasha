import { useEffect, useState } from 'react';
import { CalendarClock, Check } from 'lucide-react';
import { Button } from '../../components/Button';
import { SpeakerButton } from '../../components/SpeakerButton';
import { getUpcomingPreview } from '../../domain/asha/followups';
import { copyText } from '../../lib/clipboard';
import { MS_PER_SECOND } from '../../lib/constants';
import { formatDisplayDate, getTodayIso } from '../../lib/dates';
import { t } from '../../lib/i18n';
import { stopSpeaking } from '../../lib/tts';
import { useAppState } from '../../state/context';
import type { FollowUp, VisitRecord } from '../../types';
import { checkVisitRecord } from '../review/checks';
import { buildReadBackText } from '../review/readBack';
import { OutputCards, type OutputCardKey } from './OutputCards';

interface OutputsTabsProps {
  record: VisitRecord;
  followUps: FollowUp[];
  onAddAnother: () => void;
}

export function OutputsTabs({ record, followUps, onAddAnother }: OutputsTabsProps) {
  const { state, dispatch } = useAppState();
  const copy = t(state.lang);
  const todayIso = getTodayIso();
  const [copiedKey, setCopiedKey] = useState<OutputCardKey | null>(null);

  const flags = checkVisitRecord(record, todayIso);
  const readBackSpeech = buildReadBackText(record, flags, todayIso, state.lang);
  const upcoming = getUpcomingPreview(followUps, todayIso);
  const nextVisit = upcoming[0];

  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, []);

  const elapsedSec =
    record.confirmedAt && record.startedAt
      ? Math.max(1, Math.round((record.confirmedAt - record.startedAt) / MS_PER_SECOND))
      : null;

  const handleCopy = (key: OutputCardKey, text: string) => {
    void copyText(text).then((ok) => {
      if (ok) {
        setCopiedKey(key);
        dispatch({ type: 'SHOW_TOAST', message: copy.copied });
      } else {
        dispatch({ type: 'SHOW_TOAST', message: copy.copyFailed });
      }
    });
  };

  const handleShareWhatsApp = (text: string) => {
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      void navigator.share({ text }).catch(() => {
        // User cancelled share sheet; keep outputs intact.
      });
      return;
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <section aria-labelledby="outputs-heading" className="sheet-enter w-full space-y-4 text-start">
      <div className="civic-card flex flex-wrap items-center justify-between gap-3 p-4">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[var(--ok-bg)] text-[var(--ok)]">
              <Check aria-hidden="true" strokeWidth={1.75} className="h-4 w-4" />
            </span>
            <h2 id="outputs-heading" className="text-[1.125rem] font-bold text-[var(--ink)]">
              {record.householdName}
            </h2>
          </div>
          {elapsedSec !== null && (
            <p className="tabular-nums ps-8 text-[0.8125rem] text-[var(--ink-muted)]">
              {copy.timeToConfirmLabel}: {elapsedSec} {copy.secondsShort}
            </p>
          )}
        </div>

        <SpeakerButton text={readBackSpeech} label={copy.readBackLabel} />
      </div>

      <OutputCards
        record={record}
        nextVisit={nextVisit}
        todayIso={todayIso}
        lang={state.lang}
        copiedKey={copiedKey}
        onCopy={handleCopy}
        onShareWhatsApp={handleShareWhatsApp}
      />

      {upcoming.length > 0 && (
        <div className="civic-card p-4 sm:p-5">
          <h3 className="flex items-center gap-2 text-[1rem] font-bold text-[var(--ink)]">
            <CalendarClock
              aria-hidden="true"
              strokeWidth={1.75}
              className="h-4 w-4 text-[var(--teal)]"
            />
            <span>{copy.nextVisitsHeading}</span>
          </h3>
          <ul className="mt-2.5 divide-y divide-[var(--line)] text-[0.9375rem]">
            {upcoming.map((item) => (
              <li key={item.id} className="flex items-center justify-between gap-3 py-2">
                <span className="text-[var(--ink)]">{item.label}</span>
                <span className="tabular-nums shrink-0 font-semibold text-[var(--teal)]">
                  {formatDisplayDate(item.dueDate, state.lang)}
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-[0.8125rem] text-[var(--ink-muted)]">{copy.scheduleNotice}</p>
        </div>
      )}

      <Button variant="secondary" className="w-full" onClick={onAddAnother}>
        {copy.addAnotherVisit}
      </Button>
    </section>
  );
}
