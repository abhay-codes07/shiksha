"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { errorText, fetchSpeech } from "@/lib/api";
import type { LanguageCode } from "@/lib/languages";
import { wordAt, wordStarts } from "@/lib/readAlong";

/** Audio already fetched this session, so repeating a word is instant and free. */
const audioCache = new Map<string, string>();

/** Plays a sound to its end, or until it is paused. */
function playThrough(player: HTMLAudioElement, url: string): Promise<void> {
  return new Promise((resolve, reject) => {
    player.src = url;
    // A sound that ends is also paused, just before; waiting for "ended" keeps the two apart.
    player.onpause = () => { if (!player.ended) resolve(); };
    player.onended = () => resolve();
    player.onerror = () => reject(player.error);
    player.play().catch(reject);
  });
}

export type Speaker = ReturnType<typeof useSpeaker>;

/** Speaks text aloud in any supported language. */
export function useSpeaker() {
  const playerRef = useRef<HTMLAudioElement | null>(null);
  /** Goes up on every speak or stop, so a sound that loads too late knows not to play. */
  const requestRef = useRef(0);
  const mountedRef = useRef(false);
  /** The text being played, and the word being said right now (-1 while the sound loads). `child` while it is the child's own voice. */
  const [speaking, setSpeaking] = useState<{ text: string; word: number; child?: boolean } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const stop = useCallback(() => {
    requestRef.current++;
    playerRef.current?.pause();
    playerRef.current = null;
    setSpeaking(null);
  }, []);

  /** Says `text`. If there is a clip of the child saying it, that is played first, so the two can be compared. */
  async function speak(text: string, language: LanguageCode, childClip?: Blob) {
    // A chat reply can arrive after the child has left the screen.
    if (!mountedRef.current) return;
    stop();
    const request = requestRef.current;
    const isCurrent = () => request === requestRef.current;
    setError(null);
    setSpeaking({ text, word: -1, child: childClip !== undefined });
    // One player for both, because some phones only let a player speak that was started by a tap.
    const player = new Audio();
    playerRef.current = player;
    try {
      if (childClip) {
        const clipUrl = URL.createObjectURL(childClip);
        await playThrough(player, clipUrl).finally(() => URL.revokeObjectURL(clipUrl));
        if (!isCurrent()) return;
        setSpeaking({ text, word: -1 });
      }
      const key = `${language}:${text}`;
      const url = audioCache.get(key) ?? URL.createObjectURL(await fetchSpeech(text, language));
      audioCache.set(key, url);
      if (!isCurrent()) return;

      const starts = wordStarts(text);
      player.onplaying = function follow() {
        if (!isCurrent() || player.ended) return;
        const word = wordAt(starts, player.currentTime / player.duration);
        setSpeaking((current) => (current?.word === word ? current : { text, word }));
        requestAnimationFrame(follow);
      };
      await playThrough(player, url);
    } catch (cause) {
      // Some phones only allow a sound straight after a tap, which a chat reply is not.
      const blocked = cause instanceof DOMException && cause.name === "NotAllowedError";
      if (isCurrent()) setError(errorText(cause, blocked ? "Tap the sound button to hear it." : "Could not play the sound."));
    } finally {
      if (isCurrent()) setSpeaking(null);
    }
  }

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      stop();
    };
  }, [stop]);

  /** The word of `text` being said now: -1 while its sound loads, null if it is not playing. */
  const wordIn = (text: string) => (speaking?.text === text && !speaking.child ? speaking.word : null);
  return { speak, stop, wordIn, playingChild: speaking?.child ?? false, talking: speaking !== null && speaking.word >= 0, error };
}
