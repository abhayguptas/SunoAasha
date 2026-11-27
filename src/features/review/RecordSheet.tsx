import { useEffect, useRef } from 'react';
import { AlertTriangle, Check } from 'lucide-react';
import { Button } from '../../components/Button';
import { SpeakerButton } from '../../components/SpeakerButton';
import { getTodayIso } from '../../lib/dates';
import { t } from '../../lib/i18n';
import { speakText } from '../../lib/tts';
import { useAppState } from '../../state/context';
import type { VisitRecord } from '../../types';
import { checkVisitRecord } from './checks';
import { buildReadBackText } from './readBack';
import { RecordFieldsList } from './RecordFieldsList';

interface RecordSheetProps {
  record: VisitRecord;
  onChange: (next: VisitRecord) => void;
  onConfirm: (confirmed: VisitRecord) => void;
  onSpeakAgain: () => void;
}

export function RecordSheet({ record, onChange, onConfirm, onSpeakAgain }: RecordSheetProps) {
  const { state, dispatch } = useAppState();
  const copy = t(state.lang);
  const todayIso = getTodayIso();
  const flags = checkVisitRecord(record, todayIso);
  const readBackSpeech = buildReadBackText(record, flags, todayIso, state.lang);
  const lastSpokenKeyRef = useRef<string>('');

  useEffect(() => {
    const key = `${record.id}:${state.lang}`;
    if (lastSpokenKeyRef.current === key) return;
    lastSpokenKeyRef.current = key;
    void speakText(readBackSpeech, state.lang).then((res) => {
      if (res.missingHindiVoice) {
        dispatch({ type: 'SHOW_TOAST', message: copy.noHindiVoice });
      }
    });
  }, [record.id, state.lang, dispatch, copy.noHindiVoice, readBackSpeech]);

  return (
    <section
      aria-labelledby="review-heading"
      className="sheet-enter w-full rounded-t-[var(--radius-sheet)] rounded-b-[var(--radius-input)] border border-[var(--line)] bg-[var(--surface)] p-5 text-start shadow-xs"
    >
      <div className="flex items-center justify-between gap-3 pb-3">
        <h2 id="review-heading" className="text-[1.25rem] font-bold text-[var(--ink)]">
          {copy.heard}
        </h2>
        <SpeakerButton text={readBackSpeech} />
      </div>

      <RecordFieldsList record={record} flags={flags} todayIso={todayIso} onChange={onChange} />

      {flags.length > 0 && (
        <div
          role="status"
          className="mt-4 space-y-1 rounded-[var(--radius-input)] border border-[var(--alert)] bg-[var(--alert-bg)] px-4 py-3 text-[0.9375rem] font-semibold text-[var(--alert)]"
        >
          {flags.map((flag) => (
            <p key={flag} className="flex items-start gap-2">
              <AlertTriangle aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{copy.flagMessages[flag]}</span>
            </p>
          ))}
        </div>
      )}

      <div className="mt-5 flex flex-col gap-3 sm:flex-row">
        <Button
          variant="confirm"
          className="flex-1"
          icon={<Check aria-hidden="true" className="h-5 w-5" />}
          onClick={() => {
            onConfirm({
              ...record,
              flags,
              confirmedAt: Date.now(),
            });
          }}
        >
          {copy.looksRight}
        </Button>
        <Button variant="secondary" className="flex-1" onClick={onSpeakAgain}>
          {copy.speakAgain}
        </Button>
      </div>
    </section>
  );
}
