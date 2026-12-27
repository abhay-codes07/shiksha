"use client";

import { useSyncExternalStore } from "react";
import type { LanguageCode } from "@/lib/languages";
import { withStreak } from "@/lib/streak";

/** Everything a child does stays in their own browser: there are no accounts and no database. */
function createLocalStore<T>(key: string, initial: T) {
  const listeners = new Set<() => void>();
  let cached: T | undefined;

  function read(): T {
    if (cached !== undefined) return cached;
    try {
      cached = { ...initial, ...JSON.parse(window.localStorage.getItem(key) ?? "{}") };
    } catch {
      cached = initial;
    }
    return cached as T;
  }

  function set(next: T) {
    cached = next;
    try {
      window.localStorage.setItem(key, JSON.stringify(next));
    } catch {
      // Storage can be full or blocked; the app still works for this session.
    }
    listeners.forEach((listener) => listener());
  }

  function subscribe(listener: () => void) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  }

  return { read, set, reset: () => set(initial), use: () => useSyncExternalStore(subscribe, read, () => initial) };
}

type Profile = { ready: boolean; name: string; avatar: string; homeLanguage: LanguageCode; learnLanguage: LanguageCode };

const profiles = createLocalStore<Profile>("shiksha.profile", {
  ready: false, name: "", avatar: "🦁", homeLanguage: "en-IN", learnLanguage: "hi-IN",
});
const subscribeNever = () => () => {};

export function useProfile() {
  return {
    profile: profiles.use(),
    /** False during server render, before the browser's saved profile is read. */
    loaded: useSyncExternalStore(subscribeNever, () => true, () => false),
    saveProfile: (next: Omit<Profile, "ready">) => profiles.set({ ...next, ready: true }),
    resetProfile: profiles.reset,
  };
}

const progresses = createLocalStore("shiksha.progress", {
  stars: 0,
  streak: 0,
  lastPlayedDay: "",
  /** Keys look like "hi-IN:animals-3" so progress is tracked per language. */
  learnedWords: [] as string[],
  storiesRead: 0,
});

export function useProgress() {
  const progress = progresses.use();
  const { learnLanguage } = profiles.use();
  return {
    progress,
    isLearned: (wordId: string) => progress.learnedWords.includes(`${learnLanguage}:${wordId}`),
    addStars(count: number) {
      const current = progresses.read();
      progresses.set({ ...withStreak(current), stars: current.stars + count });
    },
    markWordLearned(wordKey: string) {
      const current = progresses.read();
      if (current.learnedWords.includes(wordKey)) return;
      progresses.set({ ...withStreak(current), learnedWords: [...current.learnedWords, wordKey] });
    },
    markStoryRead() {
      const current = progresses.read();
      progresses.set({ ...withStreak(current), storiesRead: current.storiesRead + 1 });
    },
    resetProgress: progresses.reset,
  };
}
