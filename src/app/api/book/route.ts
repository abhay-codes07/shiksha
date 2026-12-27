import { getLanguage } from "@/lib/languages";
import { findLessonWord } from "@/lib/lessons";
import { romanize } from "@/lib/romanize";
import { readPage } from "@/lib/sarvam/client";
import { explainAtHome, explainInEnglish, pickWords } from "@/lib/sarvam/tutor";
import { FriendlyError, requireFile, requireLanguage, route } from "@/lib/server/http";
import { isPageIn, pageLines } from "@/lib/text";
import type { BookPage } from "@/types";

/**
 * POST /api/book (multipart: photo, language, homeLanguage) → BookPage. The photo is passed straight to
 * Sarvam and never stored here. Costs reading it, then two opinions on its lines and words, explained.
 */
export const POST = route(10, async (request) => {
  const form = await request.formData();
  const language = requireLanguage(form.get("language"), "language");
  const home = requireLanguage(form.get("homeLanguage"), "homeLanguage");
  const photo = requireFile(form.get("photo"), "No photo was received.", "That photo is too big.");
  if (!["image/jpeg", "image/png"].includes(photo.type)) throw new FriendlyError("Please use a JPEG or PNG photo.");

  const blocks = await readPage(photo, language);
  if (!blocks.some((block) => /\p{L}/u.test(block.text ?? ""))) {
    throw new FriendlyError("I could not see any words. Try again in good light, close to the page.");
  }
  const { name } = getLanguage(language);
  if (!isPageIn(blocks, language)) {
    throw new FriendlyError(`This page does not look like ${name}. You are learning ${name} now.`);
  }
  const lines = pageLines(blocks, language).slice(0, 8);
  if (lines.length === 0) {
    throw new FriendlyError("I could not find a sentence to read. Try a page with a story or a poem.");
  }

  const [english, words] = await Promise.all([explainInEnglish(lines, language), pickWords(lines, language, 6)]);
  const [lineMeanings, wordMeanings] = await Promise.all([
    explainAtHome(english, home),
    explainAtHome(words.map((word) => word.english), home),
  ]);
  const card = (native: string, meaning: string) => ({ native, roman: romanize(native, language), meaning });
  return Response.json({
    lines: lines.map((native, index) => card(native, lineMeanings[index] ?? "")),
    // A word that is also in our lessons has a fixed meaning. Any other needs a checked one.
    words: words.flatMap(({ native }, index) => {
      const meaning = findLessonWord(native, language, home)?.meaning ?? wordMeanings[index];
      return meaning ? [card(native, meaning)] : [];
    }),
  } satisfies BookPage);
});
