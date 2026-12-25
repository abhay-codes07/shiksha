"use client";

import { useSyncExternalStore } from "react";
import type { LanguageCode } from "@/lib/languages";
import { createLocalStore } from "@/lib/storage";

export type Profile = {
  ready: boolean;
  name: string;
  avatar: string;
  homeLanguage: LanguageCode;
  learnLanguage: LanguageCode;
};

const EMPTY_PROFILE: Profile = {
  ready: false,
  name: "",
  avatar: "🦁",
  homeLanguage: "en-IN",
  learnLanguage: "hi-IN",
};

const profileStore = createLocalStore<Profile>("shiksha.profile", EMPTY_PROFILE);

/** `loaded` is false during server render, before the browser's saved profile is read. */
const subscribeNever = () => () => {};

export function useProfile() {
  const profile = useSyncExternalStore(
    profileStore.subscribe,
    profileStore.get,
    profileStore.getInitial,
  );
  const loaded = useSyncExternalStore(
    subscribeNever,
    () => true,
    () => false,
  );

  return {
    profile,
    loaded,
    saveProfile: (next: Omit<Profile, "ready">) => profileStore.set({ ...next, ready: true }),
    resetProfile: () => profileStore.set(EMPTY_PROFILE),
  };
}
