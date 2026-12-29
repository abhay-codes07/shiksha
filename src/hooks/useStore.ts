"use client";

import { useSyncExternalStore } from "react";
import type { LanguageCode } from "@/lib/languages";
import { chosenLanguages, type Learning } from "@/lib/learning";
import { localStore } from "@/lib/localStore";
import { currentStreak, withStreak } from "@/lib/streak";
import { earnWordStars, type WordStars } from "@/lib/wordStars";

/** Like useState, but kept in this browser under `name`, so it is still there after a refresh. */
export function useSaved<T>(name: string, initial: T): [T, (next: T) => void] {
  const store = localStore(name, initial);
  return [useSyncExternalStore(store.subscribe, store.read, () => initial), store.set];
}

type Profile = Learning & { ready: boolean; name: string; avatar: string; homeLanguage: LanguageCode };

const NEW_PROFILE: Profile = { ready: false, name: "", avatar: "🦁", homeLanguage: "en-IN", learnLanguages: [], learnLanguage: "hi-IN" };
const subscribeNever = () => () => {};

export function useProfile() {
  const [profile, setProfile] = useSaved("profile", NEW_PROFILE);
  return {
    profile: { ...profile, learnLanguages: chosenLanguages(profile) },
    /** False during server render, before the browser's saved profile is read. */
    loaded: useSyncExternalStore(subscribeNever, () => true, () => false),
    saveProfile: (next: Omit<Profile, "ready">) => setProfile({ ...next, ready: true }),
  };
}

const NO_PROGRESS = {
  stars: 0,
  streak: 0,
  lastPlayedDay: "",
  /** Keys look like "hi-IN:animals-3" so progress is tracked per language. */
  learnedWords: [] as string[],
  /** Finished tasks, also per language: "hi-IN:lesson:animals", "hi-IN:speak:easy", "hi-IN:story:jungle". */
  completed: [] as string[],
  storiesRead: 0,
  wordStars: { day: "", best: {} } as WordStars,
};
const progresses = localStore("progress", NO_PROGRESS);

export type Task = `${"lesson" | "speak" | "story"}:${string}`;

export function useProgress() {
  const [progress] = useSaved("progress", NO_PROGRESS);
  const { learnLanguage } = useProfile().profile;
  return {
    progress: { ...progress, streak: currentStreak(progress) },
    isLearned: (wordId: string) => progress.learnedWords.includes(`${learnLanguage}:${wordId}`),
    isDone: (task: Task) => progress.completed.includes(`${learnLanguage}:${task}`),
    addStars(count: number) {
      const current = progresses.read();
      progresses.set({ ...withStreak(current), stars: current.stars + count });
    },
    addWordStars(wordKey: string, stars: number) {
      progresses.set(earnWordStars(progresses.read(), wordKey, stars));
    },
    markWordLearned(wordKey: string) {
      const current = progresses.read();
      if (current.learnedWords.includes(wordKey)) return;
      progresses.set({ ...withStreak(current), learnedWords: [...current.learnedWords, wordKey] });
    },
    markDone(task: Task) {
      const current = progresses.read();
      const completed = [...new Set([...current.completed, `${learnLanguage}:${task}`])];
      progresses.set({ ...withStreak(current), completed });
    },
    markStoryRead() {
      const current = progresses.read();
      progresses.set({ ...withStreak(current), storiesRead: current.storiesRead + 1 });
    },
  };
}
