import { SPEAKING_LEVELS } from "../content/speakingLevels.ts";
import { ALL_WORDS, type Word } from "../content/topics.ts";
import type { LanguageCode } from "./languages.ts";

const TEACHABLE = new Map([...ALL_WORDS, ...SPEAKING_LEVELS.flatMap((level) => level.words)].map((word) => [word.id, word]));

/** The lesson words and phrases a child has said well, first learnt first. Words from their own books have no picture, so are left out. */
export function knownWords(learned: string[], language: LanguageCode): Word[] {
  const prefix = `${language}:`;
  return learned.flatMap((key) => (key.startsWith(prefix) ? TEACHABLE.get(key.slice(prefix.length)) ?? [] : []));
}

export const findWord = (id: string) => TEACHABLE.get(id);

/** The words to revise on a day ("2026-12-30"). Each day takes the next few, so in time every word comes round again. */
export function wordsForDay(words: Word[], day: string, count: number): Word[] {
  if (words.length <= count) return words;
  const start = (Date.parse(day) / 86_400_000) * count;
  return Array.from({ length: count }, (_, index) => words[(start + index) % words.length]);
}
