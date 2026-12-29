"use client";

import { useProfile } from "@/hooks/useStore";
import { inHomeScript } from "@/lib/homeScript";
import { htmlLang, type LanguageCode } from "@/lib/languages";
import type { TranslatedWord } from "@/types";

/** How a word is said, in the letters the child reads at home, or in Latin letters where that would not help. */
export function Reading({ word, language }: { word: TranslatedWord; language: LanguageCode }) {
  const home = useProfile().profile.homeLanguage;
  const reading = inHomeScript(word.native, language, home);
  return reading ? <span lang={htmlLang(home)}>{reading}</span> : word.roman;
}
