"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { fetchSpeech } from "@/lib/api";
import type { LanguageCode } from "@/lib/languages";

/** Audio already fetched this session, so repeating a word is instant and free. */
const audioCache = new Map<string, string>();

/**
 * Speaks text aloud in any supported language.
 * `speaking` holds the text currently being played (or loading), so a button can show it.
 */
export function useSpeaker() {
  const playerRef = useRef<HTMLAudioElement | null>(null);
  const [speaking, setSpeaking] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const stop = useCallback(() => {
    playerRef.current?.pause();
    playerRef.current = null;
    setSpeaking(null);
  }, []);

  const speak = useCallback(
    async (text: string, language: LanguageCode) => {
      stop();
      setError(null);
      setSpeaking(text);
      try {
        const cacheKey = `${language}:${text}`;
        let url = audioCache.get(cacheKey);
        if (!url) {
          url = URL.createObjectURL(await fetchSpeech(text, language));
          audioCache.set(cacheKey, url);
        }
        const player = new Audio(url);
        playerRef.current = player;
        await new Promise<void>((resolve, reject) => {
          player.onended = () => resolve();
          player.onpause = () => resolve();
          player.onerror = () => reject(new Error("Could not play the sound."));
          player.play().catch(reject);
        });
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : "Could not play the sound.");
      } finally {
        setSpeaking((current) => (current === text ? null : current));
      }
    },
    [stop],
  );

  useEffect(() => stop, [stop]);

  return { speak, stop, speaking, error };
}
