"use client";

import { useEffect, useRef, useState } from "react";
import { errorText, transcribe } from "@/lib/api";
import type { LanguageCode } from "@/lib/languages";
import { scoreSpeech, type SpeechScore } from "@/lib/scoring";
import type { TranslatedWord } from "@/types";
import { useRecorder } from "./useRecorder";
import { useProgress } from "./useStore";

/** What the child is asked to say. `key` is unique per word and language, e.g. "hi-IN:animals-3". */
export type ToSay = { key: string; word: TranslatedWord; others?: string[]; maxSeconds?: number };
/** `clip` is the child's own voice. It stays in memory, for playing back, and is gone when the screen closes. */
export type Said = SpeechScore & { key: string; heard: string; clip: Blob };

/** Records the child saying something, scores it and gives the stars. */
export function useSayIt(language: LanguageCode) {
  const recorder = useRecorder();
  const { addWordStars } = useProgress();
  /** What is being recorded or checked, or was last. */
  const [current, setCurrent] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);
  const [said, setSaid] = useState<Said | null>(null);
  const [error, setError] = useState<string | null>(null);

  const mountedRef = useRef(false);
  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; };
  }, []);

  /** `onSaid` is not called if the child has left the screen by then, though the stars still count. */
  function record({ key, word, others, maxSeconds }: ToSay, onSaid?: (said: Said) => void) {
    setCurrent(key);
    setSaid(null);
    setError(null);
    recorder.start(async (clip) => {
      setChecking(true);
      try {
        const { transcript: heard } = await transcribe(clip, language);
        const result = { ...scoreSpeech({ expected: word.native, roman: word.roman, language, others }, heard), key, heard, clip };
        addWordStars(key, result.stars);
        if (!mountedRef.current) return;
        setSaid(result);
        onSaid?.(result);
      } catch (cause) {
        setError(errorText(cause));
      } finally {
        setChecking(false);
      }
    }, maxSeconds);
  }

  return { record, stop: recorder.stop, stream: recorder.stream, current, checking, said, error: error ?? recorder.error };
}
