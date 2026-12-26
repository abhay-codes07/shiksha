"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { fetchSpeech } from "@/lib/api";
import type { LanguageCode } from "@/lib/languages";
import { wordAt, wordStarts } from "@/lib/readAlong";

/** Audio already fetched this session, so repeating a word is instant and free. */
const audioCache = new Map<string, string>();

/**
 * Speaks text aloud in any supported language.
 * `speaking` holds the text currently being played (or loading), so a button can show it.
 * `spokenWord` is the position of the word being said right now, or -1 when there is no sound.
 */
export function useSpeaker() {
  const playerRef = useRef<HTMLAudioElement | null>(null);
  /** Goes up on every speak or stop, so a sound that loads too late knows not to play. */
  const requestRef = useRef(0);
  const mountedRef = useRef(false);
  const [speaking, setSpeaking] = useState<string | null>(null);
  const [spokenWord, setSpokenWord] = useState(-1);
  const [error, setError] = useState<string | null>(null);

  const stop = useCallback(() => {
    requestRef.current++;
    playerRef.current?.pause();
    playerRef.current = null;
    setSpeaking(null);
    setSpokenWord(-1);
  }, []);

  const speak = useCallback(
    async (text: string, language: LanguageCode) => {
      // A chat reply can arrive after the child has left the screen.
      if (!mountedRef.current) return;
      stop();
      const request = requestRef.current;
      setError(null);
      setSpeaking(text);
      try {
        const cacheKey = `${language}:${text}`;
        let url = audioCache.get(cacheKey);
        if (!url) {
          url = URL.createObjectURL(await fetchSpeech(text, language));
          audioCache.set(cacheKey, url);
        }
        if (request !== requestRef.current) return;
        const player = new Audio(url);
        playerRef.current = player;
        const starts = wordStarts(text);
        const follow = () => {
          if (request !== requestRef.current || player.ended) return;
          setSpokenWord(wordAt(starts, player.currentTime / player.duration));
          requestAnimationFrame(follow);
        };
        player.onplaying = follow;
        await new Promise<void>((resolve, reject) => {
          player.onended = () => resolve();
          player.onpause = () => resolve();
          player.onerror = () => reject(new Error("Could not play the sound."));
          player.play().catch(reject);
        });
      } catch (cause) {
        if (request !== requestRef.current) return;
        setError(cause instanceof Error ? cause.message : "Could not play the sound.");
      } finally {
        if (request === requestRef.current) {
          setSpeaking(null);
          setSpokenWord(-1);
        }
      }
    },
    [stop],
  );

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      stop();
    };
  }, [stop]);

  return { speak, stop, speaking, spokenWord, error };
}
