"use client";

import { useSyncExternalStore } from "react";
import { createLocalStore } from "@/lib/storage";

export type Progress = {
  stars: number;
  streak: number;
  lastPlayedDay: string;
  /** Keys look like "hi-IN:animals-3" so progress is tracked per language. */
  learnedWords: string[];
  storiesRead: number;
};

const EMPTY_PROGRESS: Progress = {
  stars: 0,
  streak: 0,
  lastPlayedDay: "",
  learnedWords: [],
  storiesRead: 0,
};

const progressStore = createLocalStore<Progress>("shiksha.progress", EMPTY_PROGRESS);

function dayKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** Playing on consecutive days grows the streak; missing a day restarts it at 1. */
function withStreak(progress: Progress): Progress {
  const today = dayKey(new Date());
  if (progress.lastPlayedDay === today) return progress;
  const yesterday = dayKey(new Date(Date.now() - 24 * 60 * 60 * 1000));
  const streak = progress.lastPlayedDay === yesterday ? progress.streak + 1 : 1;
  return { ...progress, streak, lastPlayedDay: today };
}

export function useProgress() {
  const progress = useSyncExternalStore(
    progressStore.subscribe,
    progressStore.get,
    progressStore.getInitial,
  );

  return {
    progress,
    addStars: (count: number) =>
      progressStore.set((current) => ({
        ...withStreak(current),
        stars: current.stars + count,
      })),
    markWordLearned: (wordKey: string) =>
      progressStore.set((current) =>
        current.learnedWords.includes(wordKey)
          ? current
          : { ...withStreak(current), learnedWords: [...current.learnedWords, wordKey] },
      ),
    markStoryRead: () =>
      progressStore.set((current) => ({
        ...withStreak(current),
        storiesRead: current.storiesRead + 1,
      })),
    resetProgress: () => progressStore.set(EMPTY_PROGRESS),
  };
}
