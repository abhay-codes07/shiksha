import { pageLines, isPageIn } from "@/lib/pageLines";
import { getLanguage } from "@/lib/languages";
import { findLessonWord } from "@/lib/lessons";
import { romanize } from "@/lib/romanize";
import { PageTimeoutError, readPage } from "@/lib/sarvam/page";
import { explainAtHome } from "@/lib/sarvam/text";
import { explainInEnglish, pickWords } from "@/lib/sarvam/tutor";
import { BadRequestError, NotGoodEnoughError, requireLanguage, route } from "@/lib/server/http";
import type { BookPage } from "@/types";

/** Reading the page, then two opinions on its lines and on its words, each explained at home. */
const SARVAM_CALLS = 10;
/** The browser shrinks photos to well under this first. */
const MAX_PHOTO_BYTES = 4 * 1024 * 1024;
const PHOTO_TYPES = new Set(["image/jpeg", "image/png"]);
const MAX_LINES = 8;
const MAX_WORDS = 6;

/**
 * POST /api/book (multipart: photo, language, homeLanguage) → BookPage.
 * The photo is passed straight to Sarvam and never written to disk or stored here.
 */
export const POST = route(SARVAM_CALLS, async (request) => {
  const form = await request.formData();
  const photo = form.get("photo");
  const language = requireLanguage(form.get("language"), "language");
  const homeLanguage = requireLanguage(form.get("homeLanguage"), "homeLanguage");

  if (!(photo instanceof File) || photo.size === 0) throw new BadRequestError("No photo was received.");
  if (photo.size > MAX_PHOTO_BYTES) throw new BadRequestError("That photo is too big.");
  if (!PHOTO_TYPES.has(photo.type)) throw new BadRequestError("Please use a JPEG or PNG photo.");

  const blocks = await readPage(photo, language).catch((error) => {
    if (error instanceof PageTimeoutError) {
      throw new NotGoodEnoughError("That page is taking too long to read. Please try again.");
    }
    throw error;
  });
  if (!blocks.some((block) => /\p{L}/u.test(block.text ?? ""))) {
    throw new BadRequestError("I could not see any words. Try again in good light, close to the page.");
  }
  const { name } = getLanguage(language);
  if (!isPageIn(blocks, language)) {
    throw new BadRequestError(`This page does not look like ${name}. You are learning ${name} now.`);
  }
  const lines = pageLines(blocks, language).slice(0, MAX_LINES);
  if (lines.length === 0) {
    throw new BadRequestError("I could not find a sentence to read. Try a page with a story or a poem.");
  }

  const [english, words] = await Promise.all([
    explainInEnglish(lines, language),
    pickWords(lines, language, MAX_WORDS),
  ]);
  const [lineMeanings, wordMeanings] = await Promise.all([
    explainWhereKnown(english, homeLanguage),
    explainAtHome(words.map((word) => word.english), homeLanguage),
  ]);

  const page: BookPage = {
    lines: lines.map((native, index) => ({
      native,
      roman: romanize(native, language),
      meaning: lineMeanings[index] ?? "",
    })),
    // A word that is also in our lessons has a fixed meaning. Any other needs a checked one.
    words: words.flatMap(({ native }, index) => {
      const known = findLessonWord(native, language, homeLanguage);
      const meaning = known?.meaning ?? wordMeanings[index];
      return meaning ? [{ native, roman: romanize(native, language), meaning }] : [];
    }),
  };
  return Response.json(page);
});

/** explainAtHome, leaving out the lines whose English is already in doubt. */
async function explainWhereKnown(
  english: (string | null)[],
  homeLanguage: Parameters<typeof explainAtHome>[1],
): Promise<(string | null)[]> {
  const known = english.filter((line) => line !== null);
  const explained = await explainAtHome(known, homeLanguage);
  let next = 0;
  return english.map((line) => (line === null ? null : explained[next++]));
}
