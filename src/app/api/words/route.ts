import { BadRequestError, inBatches, requireLanguage, requireText, route } from "@/lib/server/http";
import { teachPhrase } from "@/lib/sarvam/text";

const MAX_WORDS = 10;
const MAX_WORD_LENGTH = 60;
const WORDS_AT_ONCE = 4;

/** POST /api/words { words, language, homeLanguage } → { words: TranslatedWord[] } */
export const POST = route(async (request) => {
  const body = await request.json();
  const language = requireLanguage(body.language, "language");
  const homeLanguage = requireLanguage(body.homeLanguage, "homeLanguage");

  if (!Array.isArray(body.words) || body.words.length === 0 || body.words.length > MAX_WORDS) {
    throw new BadRequestError(`"words" must be a list of 1 to ${MAX_WORDS} words.`);
  }
  const english: string[] = body.words.map((word: unknown) =>
    requireText(word, "words", MAX_WORD_LENGTH),
  );

  const words = await inBatches(english, WORDS_AT_ONCE, (word) =>
    teachPhrase(word, language, homeLanguage),
  );
  return Response.json({ words });
});
