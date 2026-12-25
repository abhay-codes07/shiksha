import { ALL_WORDS } from "@/content/topics";
import { BadRequestError, inBatches, requireLanguage, route } from "@/lib/server/http";
import { teachWord } from "@/lib/sarvam/text";

/** Usually none: lessons are cached, and only the first child to open one costs more. */
const SARVAM_CALLS = 2;
const MAX_WORDS = 10;
const WORDS_AT_ONCE = 4;
/** Only lesson words are translated, so this route is no use as a free translator. */
const LESSON_WORDS = new Set(ALL_WORDS.map((word) => word.text));

/** POST /api/words { words, language, homeLanguage } → { words: TranslatedWord[] } */
export const POST = route(SARVAM_CALLS, async (request) => {
  const body = await request.json();
  const language = requireLanguage(body.language, "language");
  const homeLanguage = requireLanguage(body.homeLanguage, "homeLanguage");

  if (!Array.isArray(body.words) || body.words.length === 0 || body.words.length > MAX_WORDS) {
    throw new BadRequestError(`"words" must be a list of 1 to ${MAX_WORDS} words.`);
  }
  const english: string[] = body.words;
  if (!english.every((word) => LESSON_WORDS.has(word))) {
    throw new BadRequestError('"words" must be words from a Shiksha lesson.');
  }

  const words = await inBatches(english, WORDS_AT_ONCE, (word) =>
    teachWord(word, language, homeLanguage),
  );
  return Response.json({ words });
});
