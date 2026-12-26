"use client";

import { useCallback, useState } from "react";
import { transcribe } from "@/lib/api";
import type { LanguageCode } from "@/lib/languages";
import { scoreSpeech, type SpeechScore, type SpeechTarget } from "@/lib/scoring";
import { useRecorder } from "./useRecorder";

export type SayItResult = SpeechScore & { heard: string };

/**
 * The "say it back" loop: record the child, transcribe with Sarvam,
 * and score how close they were to the expected phrase.
 */
export function useSayIt(language: LanguageCode) {
  const recorder = useRecorder();
  const [checking, setChecking] = useState(false);
  const [result, setResult] = useState<SayItResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const start = useCallback(
    (target: Omit<SpeechTarget, "language">, onScored?: (result: SayItResult) => void) => {
      setResult(null);
      setError(null);
      recorder.start(async (clip) => {
        if (!clip) return;
        setChecking(true);
        try {
          const { transcript: heard } = await transcribe(clip, language);
          const scored = { ...scoreSpeech({ ...target, language }, heard), heard };
          setResult(scored);
          onScored?.(scored);
        } catch (cause) {
          setError(cause instanceof Error ? cause.message : "Something went wrong.");
        } finally {
          setChecking(false);
        }
      });
    },
    [recorder, language],
  );

  return {
    start,
    stop: recorder.stop,
    recording: recorder.recording,
    stream: recorder.stream,
    checking,
    result,
    error: error ?? recorder.error,
    clear: () => setResult(null),
  };
}
