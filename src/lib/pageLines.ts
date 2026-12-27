import { isCleanLine, scriptShare } from "./checks.ts";
import type { LanguageCode } from "./languages.ts";

/** One piece of a printed page, as Sarvam's document reader returns it. */
export type PageBlock = { text?: string; layout_tag?: string; reading_order?: number };

/** Parts of a page that are not for reading aloud. */
const SKIPPED_PARTS = new Set(["header", "footer", "page-number", "footnote", "table"]);
/** Longer sentences are too much for one card. */
const MAX_WORDS = 22;
/** A sentence, up to and including its full stop and any closing quote. */
const SENTENCE = /[^.।॥?!]+(?:[.।॥?!]+["'”’)]*)?/gu;

/**
 * The sentences of a page that a child can read along with, in order. Anything that is not
 * wholly in the language, such as a word list with English in it, is left out.
 */
export function pageLines(blocks: PageBlock[], language: LanguageCode): string[] {
  const sentences = [...blocks]
    .sort((a, b) => (a.reading_order ?? 0) - (b.reading_order ?? 0))
    .filter((block) => !SKIPPED_PARTS.has(block.layout_tag ?? ""))
    .flatMap((block) => (block.text ?? "").replace(/\s+/g, " ").match(SENTENCE) ?? [])
    .map((sentence) => sentence.replace(/^[\s\d).•*–-]+/, "").trim())
    .filter((sentence) => isCleanLine(sentence, language, MAX_WORDS));
  return [...new Set(sentences)];
}

/** Is most of the page's writing in this language's script? */
export function isPageIn(blocks: PageBlock[], language: LanguageCode): boolean {
  return scriptShare(blocks.map((block) => block.text ?? "").join(" "), language) > 0.5;
}
