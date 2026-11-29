import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { generateFollowUpsForRecord } from '../../domain/asha/followups';
import { MAX_TRANSCRIPT_CHARS } from '../../lib/constants';
import { getTodayIso } from '../../lib/dates';
import { t } from '../../lib/i18n';
import { useAppState } from '../../state/context';
import type { FollowUp, MissingFieldKey, SpeakStage, VisitRecord } from '../../types';
import type { ExtractedRecord } from '../extract/schema';
import { HowItWorksCard } from './HowItWorksCard';
import { OutputsPreviewSection } from './OutputsPreviewSection';
import { SpeechIdlePanel } from './SpeechIdlePanel';
import { useSpeechInput } from './useSpeechInput';

const MissingFieldPrompt = lazy(() =>
  import('./MissingFieldPrompt').then((m) => ({ default: m.MissingFieldPrompt })),
);
const RecordSheet = lazy(() =>
  import('../review/RecordSheet').then((m) => ({ default: m.RecordSheet })),
);
const OutputsTabs = lazy(() =>
  import('../outputs/OutputsTabs').then((m) => ({ default: m.OutputsTabs })),
);

export function SpeakScreen() {
  const { state, dispatch } = useAppState();
  const copy = t(state.lang);

  const [stage, setStage] = useState<SpeakStage>('idle');
  const [showTextBox, setShowTextBox] = useState(false);
  const [draftText, setDraftText] = useState('');
  const [extracted, setExtracted] = useState<ExtractedRecord | null>(null);
  const [missingQueue, setMissingQueue] = useState<MissingFieldKey[]>([]);
  const [skippedFields, setSkippedFields] = useState<Set<MissingFieldKey>>(new Set());
  const [activeRecord, setActiveRecord] = useState<VisitRecord | null>(null);
  const [recordFollowUps, setRecordFollowUps] = useState<FollowUp[]>([]);
  const startedAtRef = useRef<number>(Date.now());

  const finalizeExtraction = useCallback(
    async (nextExtracted: ExtractedRecord, nextSkipped: Set<MissingFieldKey>) => {
      const { getMissingFieldQueue, buildDraftVisitRecord } =
        await import('../extract/extractRecord');
      const queue = getMissingFieldQueue(nextExtracted, nextSkipped);
      if (queue.length > 0) {
        setExtracted(nextExtracted);
        setMissingQueue(queue);
        setStage('asking-missing');
        return;
      }
      const record = buildDraftVisitRecord(nextExtracted, {
        todayIso: getTodayIso(),
        lang: state.lang,
        startedAt: startedAtRef.current,
      });
      setMissingQueue([]);
      setActiveRecord(record);
      setStage('review');
    },
    [state.lang],
  );

  const processTranscript = useCallback(
    (raw: string) => {
      const cleaned = raw.trim().slice(0, MAX_TRANSCRIPT_CHARS);
      if (!cleaned) return;
      startedAtRef.current = Date.now();
      const freshSkipped = new Set<MissingFieldKey>();
      setSkippedFields(freshSkipped);
      setStage('processing');

      void import('../extract/extractRecord')
        .then(({ extractRecordFromSpeech }) =>
          extractRecordFromSpeech(cleaned, {
            todayIso: getTodayIso(),
            lang: state.lang,
            aiAvailable: state.aiAvailable,
            isOffline: state.isOffline,
          }),
        )
        .then((outcome) => {
          if (outcome.llmFailed) {
            dispatch({ type: 'SHOW_TOAST', message: copy.llmFallbackNotice });
          }
          return finalizeExtraction(outcome.extracted, freshSkipped);
        });
    },
    [
      copy.llmFallbackNotice,
      dispatch,
      finalizeExtraction,
      state.aiAvailable,
      state.isOffline,
      state.lang,
    ],
  );

  const speech = useSpeechInput({
    speechLang: state.speechLang,
    onFinalTranscript: (text) => {
      setDraftText(text);
      processTranscript(text);
    },
  });

  useEffect(() => {
    if (speech.errorCode) {
      setShowTextBox(true);
    }
  }, [speech.errorCode]);

  useEffect(() => {
    if (stage === 'listening' && !speech.isListening && !speech.isTranscribing) {
      setStage('idle');
    }
  }, [stage, speech.isListening, speech.isTranscribing]);

  const toggleMic = useCallback(() => {
    if (speech.isListening) {
      speech.stop();
    } else {
      setStage('listening');
      speech.start();
    }
  }, [speech]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.code !== 'Space' || event.repeat) return;
      if (stage !== 'idle' && stage !== 'listening') return;
      const target = event.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'BUTTON') return;
      if (target?.isContentEditable) return;
      event.preventDefault();
      toggleMic();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [stage, toggleMic]);

  const resetToIdle = () => {
    speech.stop();
    setStage('idle');
    setShowTextBox(false);
    setDraftText('');
    setExtracted(null);
    setMissingQueue([]);
    setActiveRecord(null);
    setRecordFollowUps([]);
    setSkippedFields(new Set());
  };

  const handleConfirm = (confirmed: VisitRecord) => {
    const generated = generateFollowUpsForRecord(confirmed, getTodayIso(), state.lang);
    setActiveRecord(confirmed);
    setRecordFollowUps(generated);
    dispatch({ type: 'ADD_VISIT', record: confirmed, followUps: generated });
    setStage('outputs');
  };

  const currentMissing = missingQueue[0];
  const orbMode =
    stage === 'processing' || speech.isTranscribing
      ? 'processing'
      : speech.isListening
        ? 'listening'
        : 'idle';
  const showRightPanel = (stage === 'review' || stage === 'outputs') && activeRecord !== null;

  const handleMissingFieldAnswer = async (
    baseExtracted: ExtractedRecord,
    field: MissingFieldKey,
    answer: string,
  ) => {
    const todayIso = getTodayIso();
    const { applyMissingFieldAnswer, extractRecordFromSpeech, getMissingFieldQueue } =
      await import('../extract/extractRecord');

    let updated = baseExtracted;

    // Route natural conversational replies through the AI semantic layer first so
    // carrier phrases ("परिवार का नाम है गुप्ता फैमिली") and intent are cleanly parsed.
    if (state.aiAvailable && !state.isOffline) {
      setStage('processing');
      const llmOutcome = await extractRecordFromSpeech(answer, {
        todayIso,
        lang: state.lang,
        aiAvailable: true,
        isOffline: false,
        targetField: field,
      });
      if (!llmOutcome.llmFailed) {
        const aiExt = llmOutcome.extracted;
        updated = {
          ...updated,
          visit_date: updated.visit_date ?? aiExt.visit_date,
          household_name: updated.household_name ?? aiExt.household_name,
          person_name: updated.person_name ?? aiExt.person_name,
          person_type: updated.person_type ?? aiExt.person_type,
          dob_or_delivery_date: updated.dob_or_delivery_date ?? aiExt.dob_or_delivery_date,
          age_days: updated.age_days ?? aiExt.age_days,
          age_months: updated.age_months ?? aiExt.age_months,
          weight_kg: updated.weight_kg ?? aiExt.weight_kg,
          delivery_type: updated.delivery_type ?? aiExt.delivery_type,
          visit_type: updated.visit_type ?? aiExt.visit_type,
          notes: updated.notes ?? aiExt.notes,
        };
      }
    }

    if (getMissingFieldQueue(updated, skippedFields).includes(field)) {
      updated = applyMissingFieldAnswer(updated, field, answer, todayIso);
    }

    if (getMissingFieldQueue(updated, skippedFields).includes(field)) {
      setStage('asking-missing');
      dispatch({ type: 'SHOW_TOAST', message: copy.answerNotUnderstood });
      return;
    }

    await finalizeExtraction(updated, skippedFields);
  };

  return (
    <div className="mx-auto max-w-[1080px] space-y-8">
      <div
        className={
          showRightPanel
            ? 'mx-auto max-w-[720px] space-y-8 lg:grid lg:max-w-none lg:grid-cols-2 lg:items-start lg:gap-8 lg:space-y-0'
            : 'mx-auto max-w-[720px] space-y-10'
        }
      >
        <div className={showRightPanel ? 'hidden space-y-8 lg:block' : 'space-y-10'}>
          <section className="flex flex-col items-center gap-5 pt-2 text-center">
            {(stage === 'idle' ||
              stage === 'listening' ||
              stage === 'processing' ||
              showRightPanel) && (
              <SpeechIdlePanel
                mode={orbMode}
                transcript={speech.transcript}
                errorCode={speech.errorCode}
                showTextBox={showTextBox}
                draftText={draftText}
                onToggleMic={toggleMic}
                onToggleTextBox={() => {
                  setShowTextBox((prev) => !prev);
                }}
                onChangeDraft={setDraftText}
                onSubmitTranscript={processTranscript}
              />
            )}

            {stage === 'asking-missing' && extracted && currentMissing && (
              <Suspense fallback={null}>
                <MissingFieldPrompt
                  field={currentMissing}
                  onAnswer={(answer) => {
                    void handleMissingFieldAnswer(extracted, currentMissing, answer);
                  }}
                  onSkip={
                    currentMissing === 'weight'
                      ? () => {
                          const nextSkipped = new Set(skippedFields);
                          nextSkipped.add('weight');
                          setSkippedFields(nextSkipped);
                          void finalizeExtraction(extracted, nextSkipped);
                        }
                      : undefined
                  }
                  onRestart={resetToIdle}
                />
              </Suspense>
            )}
          </section>

          {!showRightPanel && (
            <>
              <OutputsPreviewSection />
              <HowItWorksCard />
            </>
          )}
        </div>

        {showRightPanel && (
          <div className="space-y-6">
            <Suspense fallback={null}>
              {stage === 'review' && (
                <RecordSheet
                  record={activeRecord}
                  onChange={setActiveRecord}
                  onConfirm={handleConfirm}
                  onSpeakAgain={resetToIdle}
                />
              )}
              {stage === 'outputs' && (
                <OutputsTabs
                  record={activeRecord}
                  followUps={recordFollowUps}
                  onAddAnother={resetToIdle}
                />
              )}
            </Suspense>
            <HowItWorksCard />
          </div>
        )}
      </div>
    </div>
  );
}
