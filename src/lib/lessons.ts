import { LESSON_WORDS } from "../content/lessonWords.ts";
import { ALL_WORDS, type Word } from "../content/topics.ts";
import type { TranslatedWord } from "../types/index.ts";
import type { LanguageCode } from "./languages.ts";
import { romanize } from "./romanize.ts";

function wordIn(english: string, language: LanguageCode): string {
  return language === "en-IN" ? english : LESSON_WORDS[language][english];
}

/** Everything a card needs for one lesson word. All of it is fixed, so it is always the same. */
export function teachWord(
  english: string,
  learnLanguage: LanguageCode,
  homeLanguage: LanguageCode,
): TranslatedWord {
  const native = wordIn(english, learnLanguage);
  return { native, roman: romanize(native, learnLanguage), meaning: wordIn(english, homeLanguage) };
}

/** The lesson word written exactly this way, if there is one. */
export function findLessonWord(
  native: string,
  learnLanguage: LanguageCode,
  homeLanguage: LanguageCode,
): { word: Word; meaning: string } | null {
  const word = ALL_WORDS.find(({ text }) => wordIn(text, learnLanguage) === native.normalize("NFC"));
  return word ? { word, meaning: wordIn(word.text, homeLanguage) } : null;
}
