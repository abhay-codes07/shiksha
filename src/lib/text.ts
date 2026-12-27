import { isCleanLine, scriptShare } from "./checks.ts";
import type { LanguageCode } from "./languages.ts";

/**
 * Mayura leaves a run of dots where it skipped a word ("I love dogs .... Do you?"), and sometimes
 * opens a bracket or a quotation that it never closes. A normal "wait..." is left alone.
 */
export function tidyTranslation(text: string): string {
  return text
    .replace(/[.!?]?\s+\.{2,}(?=\s|$)|\.{4,}/g, ".")
    .replace(/\s{2,}/g, " ")
    .trim()
    .replace(/^\((?!.*\))|^["“](?!.*["”])/, "");
}

/** The longest text `/api/speak` will read aloud in one go. */
export const MAX_SPOKEN_LENGTH = 400;

/** Shortens text to what can be spoken, ending on a whole sentence (or word) where possible. */
export function fitForSpeech(text: string, maxLength = MAX_SPOKEN_LENGTH): string {
  if (text.length <= maxLength) return text;
  const start = text.slice(0, maxLength);
  return (start.match(/^[\s\S]*[.!?।॥]/)?.[0] ?? start.match(/^[\s\S]*(?=\s)/)?.[0] ?? start).trim();
}

/** One piece of a printed page, as Sarvam's document reader returns it. */
export type PageBlock = { text?: string; layout_tag?: string; reading_order?: number };

const NOT_FOR_READING = new Set(["header", "footer", "page-number", "footnote", "table"]);

/** The sentences of a page to read aloud, in order, leaving out any not wholly in the language. */
export function pageLines(blocks: PageBlock[], language: LanguageCode): string[] {
  const sentences = [...blocks]
    .sort((a, b) => (a.reading_order ?? 0) - (b.reading_order ?? 0))
    .filter((block) => !NOT_FOR_READING.has(block.layout_tag ?? ""))
    .flatMap((block) => (block.text ?? "").replace(/\s+/g, " ").match(/[^.।॥?!]+(?:[.।॥?!]+["'”’)]*)?/gu) ?? [])
    .map((sentence) => sentence.replace(/^[\s\d).•*–-]+/, "").trim())
    .filter((sentence) => isCleanLine(sentence, language, 22));
  return [...new Set(sentences)];
}

/** Is most of the page's writing in this language's script? */
export function isPageIn(blocks: PageBlock[], language: LanguageCode): boolean {
  return scriptShare(blocks.map((block) => block.text ?? "").join(" "), language) > 0.5;
}
