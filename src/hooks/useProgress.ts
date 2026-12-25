"use client";

import { useSyncExternalStore } from "react";
import { createLocalStore } from "@/lib/storage";
import { withStreak } from "@/lib/streak";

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
