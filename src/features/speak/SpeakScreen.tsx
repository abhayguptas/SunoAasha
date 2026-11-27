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
    if (speech.errorCode === 'mic_denied' || speech.errorCode === 'unsupported') {
      setShowTextBox(true);
    }
  }, [speech.errorCode]);

  const toggleMic = useCallback(() => {
    if (speech.isListening) {
      speech.stop();
      setStage('idle');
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
  const orbMode = stage === 'processing' ? 'processing' : speech.isListening ? 'listening' : 'idle';
  const showRightPanel = (stage === 'review' || stage === 'outputs') && activeRecord !== null;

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
                    void import('../extract/extractRecord').then(({ applyMissingFieldAnswer }) => {
                      const updated = applyMissingFieldAnswer(
                        extracted,
                        currentMissing,
                        answer,
                        getTodayIso(),
                      );
                      return finalizeExtraction(updated, skippedFields);
                    });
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
