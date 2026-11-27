import { useCallback, useEffect, useRef, useState } from 'react';
import { Button } from '../../components/Button';
import { MAX_TRANSCRIPT_CHARS, MS_PER_SECOND } from '../../lib/constants';
import { getTodayIso } from '../../lib/dates';
import { t } from '../../lib/i18n';
import { useAppState } from '../../state/context';
import type { MissingFieldKey, SpeakStage, VisitRecord } from '../../types';
import {
  applyMissingFieldAnswer,
  buildDraftVisitRecord,
  extractRecordFromSpeech,
  getMissingFieldQueue,
} from '../extract/extractRecord';
import type { ExtractedRecord } from '../extract/schema';
import { RecordSheet } from '../review/RecordSheet';
import { HowItWorksCard } from './HowItWorksCard';
import { MissingFieldPrompt } from './MissingFieldPrompt';
import { SpeechIdlePanel } from './SpeechIdlePanel';
import { useSpeechInput } from './useSpeechInput';

export function SpeakScreen() {
  const { state, dispatch } = useAppState();
  const copy = t(state.lang);

  const [stage, setStage] = useState<SpeakStage>('idle');
  const [showTextBox, setShowTextBox] = useState(false);
  const [draftText, setDraftText] = useState('');
  const [extracted, setExtracted] = useState<ExtractedRecord | null>(null);
  const [skippedFields, setSkippedFields] = useState<Set<MissingFieldKey>>(new Set());
  const [activeRecord, setActiveRecord] = useState<VisitRecord | null>(null);
  const startedAtRef = useRef<number>(Date.now());

  const finalizeExtraction = useCallback(
    (nextExtracted: ExtractedRecord, nextSkipped: Set<MissingFieldKey>) => {
      const queue = getMissingFieldQueue(nextExtracted, nextSkipped);
      if (queue.length > 0) {
        setExtracted(nextExtracted);
        setStage('asking-missing');
        return;
      }
      const record = buildDraftVisitRecord(nextExtracted, {
        todayIso: getTodayIso(),
        lang: state.lang,
        startedAt: startedAtRef.current,
      });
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

      void extractRecordFromSpeech(cleaned, {
        todayIso: getTodayIso(),
        lang: state.lang,
        aiAvailable: state.aiAvailable,
        isOffline: state.isOffline,
      }).then((outcome) => {
        if (outcome.llmFailed) {
          dispatch({ type: 'SHOW_TOAST', message: copy.llmFallbackNotice });
        }
        finalizeExtraction(outcome.extracted, freshSkipped);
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
    setExtracted(null);
    setActiveRecord(null);
    setSkippedFields(new Set());
  };

  const handleConfirm = (confirmed: VisitRecord) => {
    setActiveRecord(confirmed);
    dispatch({ type: 'ADD_VISIT', record: confirmed, followUps: [] });
    setStage('outputs');
  };

  const missingQueue = extracted ? getMissingFieldQueue(extracted, skippedFields) : [];
  const currentMissing = missingQueue[0];
  const orbMode = stage === 'processing' ? 'processing' : speech.isListening ? 'listening' : 'idle';
  const showRightPanel = (stage === 'review' || stage === 'outputs') && activeRecord !== null;

  const elapsedSec =
    activeRecord?.confirmedAt && activeRecord.startedAt
      ? Math.max(1, Math.round((activeRecord.confirmedAt - activeRecord.startedAt) / MS_PER_SECOND))
      : null;

  return (
    <div
      className={`mx-auto space-y-8 ${showRightPanel ? 'max-w-[720px] lg:grid lg:max-w-[1080px] lg:grid-cols-2 lg:items-start lg:gap-8 lg:space-y-0' : 'max-w-[720px]'}`}
    >
      <div className={showRightPanel ? 'hidden space-y-8 lg:block' : 'space-y-8'}>
        <section className="flex flex-col items-center gap-6 pt-2 text-center">
          <h1 className="text-[1.625rem] font-bold sm:text-[2rem]">{copy.tagline}</h1>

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
            <MissingFieldPrompt
              field={currentMissing}
              onAnswer={(answer) => {
                const updated = applyMissingFieldAnswer(
                  extracted,
                  currentMissing,
                  answer,
                  getTodayIso(),
                );
                finalizeExtraction(updated, skippedFields);
              }}
              onSkip={
                currentMissing === 'weight'
                  ? () => {
                      const nextSkipped = new Set(skippedFields);
                      nextSkipped.add('weight');
                      setSkippedFields(nextSkipped);
                      finalizeExtraction(extracted, nextSkipped);
                    }
                  : undefined
              }
              onRestart={resetToIdle}
            />
          )}
        </section>
        {!showRightPanel && <HowItWorksCard />}
      </div>

      {showRightPanel && (
        <div className="space-y-4">
          {stage === 'review' && (
            <RecordSheet
              record={activeRecord}
              onChange={setActiveRecord}
              onConfirm={handleConfirm}
              onSpeakAgain={resetToIdle}
            />
          )}
          {stage === 'outputs' && (
            <div className="rounded-[var(--radius-sheet)] border border-[var(--line)] bg-[var(--mist)] p-5 text-start">
              <p className="font-bold text-[var(--ok)]">
                {copy.looksRight} — {activeRecord.householdName}
              </p>
              {elapsedSec !== null && (
                <p className="mt-1 text-[0.9375rem] text-[var(--ink-muted)]">
                  {copy.timeToConfirmLabel}: {elapsedSec} {copy.secondsShort}
                </p>
              )}
              <div className="mt-4">
                <Button variant="primary" onClick={resetToIdle}>
                  {copy.addAnotherVisit}
                </Button>
              </div>
            </div>
          )}
          <HowItWorksCard />
        </div>
      )}
    </div>
  );
}
