import { LESSON_WORDS } from "../content/lessonWords.ts";
import { SPEAKING_PHRASES } from "../content/speakingLevels.ts";
import { ALL_WORDS, type Word } from "../content/topics.ts";
import type { TranslatedWord } from "../types/index.ts";
import type { LanguageCode } from "./languages.ts";
import { romanize } from "./romanize.ts";

const wordIn = (english: string, language: LanguageCode) =>
  language === "en-IN" ? english : LESSON_WORDS[language][english] ?? SPEAKING_PHRASES[language][english];

/** Everything a card needs for one lesson word or speaking phrase. All of it is fixed, so it is always the same. */
export function teachWord(english: string, learning: LanguageCode, home: LanguageCode): TranslatedWord {
  const native = wordIn(english, learning);
  return { native, roman: romanize(native, learning), meaning: wordIn(english, home) };
}

/** The lesson word written exactly this way, if there is one. */
export function findLessonWord(
  native: string,
  learning: LanguageCode,
  home: LanguageCode,
): { word: Word; meaning: string } | null {
  const word = ALL_WORDS.find(({ text }) => wordIn(text, learning) === native.normalize("NFC"));
  return word ? { word, meaning: wordIn(word.text, home) } : null;
}
