"use client";

import { useEffect, useState } from "react";
import { fetchWords } from "@/lib/api";
import type { LanguageCode } from "@/lib/languages";
import type { TranslatedWord } from "@/types";

const STORAGE_PREFIX = "shiksha.words.";

function readSaved(key: string): TranslatedWord[] | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_PREFIX + key);
    return raw ? (JSON.parse(raw) as TranslatedWord[]) : null;
  } catch {
    return null;
  }
}

function save(key: string, words: TranslatedWord[]) {
  try {
    window.localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(words));
  } catch {
    // A full or blocked storage only costs a repeat request next time.
  }
}

type Loaded = { key: string; words: TranslatedWord[] | null; error: string | null };

/**
 * Translates a list of English words into the language being learnt.
 * Results are saved on the device, so each lesson is translated only once.
 */
export function useTranslatedWords(
  cacheId: string,
  words: string[],
  language: LanguageCode,
  homeLanguage: LanguageCode,
) {
  const key = `${cacheId}.${language}.${homeLanguage}`;
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    const saved = readSaved(key);
    const request = saved
      ? Promise.resolve({ words: saved })
      : fetchWords(words, language, homeLanguage);

    request
      .then((result) => {
        if (cancelled) return;
        save(key, result.words);
        setLoaded({ key, words: result.words, error: null });
      })
      .catch((cause: Error) => {
        if (!cancelled) setLoaded({ key, words: null, error: cause.message });
      });

    return () => {
      cancelled = true;
    };
    // `words` is derived from `cacheId`, so the key alone decides when to refetch.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, attempt]);

  const current = loaded?.key === key ? loaded : null;
  return {
    translated: current?.words ?? null,
    error: current?.error ?? null,
    loading: current === null,
    retry: () => {
      setLoaded(null);
      setAttempt((count) => count + 1);
    },
  };
}
