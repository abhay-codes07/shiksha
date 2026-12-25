import "server-only";
import type { LanguageCode } from "@/lib/languages";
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
  return response.translated_text.trim();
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
 * Everything a card needs for one English phrase: the phrase in the language being
 * learnt, how to read it, and what it means in the child's home language.
 */
export async function teachPhrase(
  english: string,
  learnLanguage: LanguageCode,
  homeLanguage: LanguageCode,
): Promise<TranslatedWord> {
  const [native, meaning] = await Promise.all([
    translateText(english, "en-IN", learnLanguage),
    translateText(english, "en-IN", homeLanguage),
  ]);
  return { native, roman: await romanize(native, learnLanguage), meaning };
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
  return { native, roman, meaning };
}
