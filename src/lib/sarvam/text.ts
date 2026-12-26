import "server-only";
import { unstable_cache } from "next/cache";
import type { LanguageCode } from "@/lib/languages";
import { tidyTranslation } from "@/lib/tidy";
import type { TranslatedWord } from "@/types";
import { getSarvam, MODELS } from "./client";

/** Translate text between any two supported languages with Sarvam Mayura. */
export async function translateText(
  text: string,
  from: LanguageCode,
  to: LanguageCode,
): Promise<string> {
  if (from === to) return text;
  const response = await getSarvam().text.translate({
    input: text,
    source_language_code: from,
    target_language_code: to,
    model: MODELS.translate,
  });
  return tidyTranslation(response.translated_text);
}

/** Write Indian-language text in Latin letters, e.g. "नमस्ते" → "namaste". */
export async function romanize(text: string, language: LanguageCode): Promise<string> {
  if (language === "en-IN") return "";
  const response = await getSarvam().text.transliterate({
    input: text,
    source_language_code: language,
    target_language_code: "en-IN",
  });
  return response.transliterated_text.trim();
}

/**
 * Lesson words never change, so each is paid for once per language and then shared by every child.
 * `use cache` would hide which Sarvam error happened in production; this passes it through.
 * To fetch fresh translations, change the first part of the key.
 */
const translateOnce = unstable_cache(translateText, ["lesson-translate-1", MODELS.translate]);
const romanizeOnce = unstable_cache(romanize, ["lesson-romanize-1"]);

/**
 * Everything a card needs for one English lesson word: the word in the language being
 * learnt, how to read it, and what it means in the child's home language.
 */
export async function teachWord(
  english: string,
  learnLanguage: LanguageCode,
  homeLanguage: LanguageCode,
): Promise<TranslatedWord> {
  const [native, meaning] = await Promise.all([
    translateOnce(english, "en-IN", learnLanguage),
    translateOnce(english, "en-IN", homeLanguage),
  ]);
  return { native, roman: await romanizeOnce(native, learnLanguage), meaning };
}

/** A reading far longer than its sentence is the transliterator stuck in a loop, not a reading. */
const MAX_READING_GROWTH = 3;

function sensibleReading(roman: string, native: string): string {
  return roman.length > native.length * MAX_READING_GROWTH ? "" : roman;
}

/** Explain a line that is already in the language being learnt. */
export async function explainLine(
  native: string,
  learnLanguage: LanguageCode,
  homeLanguage: LanguageCode,
): Promise<TranslatedWord> {
  const [roman, meaning] = await Promise.all([
    romanize(native, learnLanguage),
    translateText(native, learnLanguage, homeLanguage),
  ]);
  return { native, roman: sensibleReading(roman, native), meaning };
}
