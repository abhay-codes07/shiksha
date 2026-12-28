import type { BookPage, TranslatedWord } from "../types/index.ts";

/** Each page takes a few seconds and about ten Sarvam calls, so a child reads a few at a time. */
export const MAX_PAGES = 5;
/** Enough words to practise in one sitting, however many pages were read. */
const MAX_WORDS = 10;

/** The list with one item swapped with its neighbour: step -1 moves it earlier, 1 later. */
export function moveItem<T>(items: T[], index: number, step: 1 | -1): T[] {
  const other = index + step;
  if (other < 0 || other >= items.length) return items;
  const moved = [...items];
  [moved[index], moved[other]] = [moved[other], moved[index]];
  return moved;
}

/** Words to practise after the last page: each one once, taking turns so that every page has some. */
export function wordsFromPages(pages: BookPage[]): TranslatedWord[] {
  const longest = Math.max(0, ...pages.map((page) => page.words.length));
  const inTurn = Array.from({ length: longest }, (_, turn) => pages.flatMap((page) => page.words[turn] ?? [])).flat();
  return [...new Map(inTurn.map((word) => [word.native, word])).values()].slice(0, MAX_WORDS);
}
