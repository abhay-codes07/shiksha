import "server-only";
import { sameMeaning } from "@/lib/checks";
import type { LanguageCode } from "@/lib/languages";
import { tidyTranslation } from "@/lib/tidy";
import { getSarvam, MODELS } from "./client";

async function translate(text: string, from: LanguageCode, to: LanguageCode): Promise<string> {
  const response = await getSarvam().text.translate({
    input: text,
    source_language_code: from,
    target_language_code: to,
    model: MODELS.translate,
  });
  return response.translated_text;
}

/**
 * Translate several lines with Sarvam Mayura, in one call. Lines that belong together are
 * translated better together, and it is quicker. Full stops are left off because Mayura takes
 * them as a sign to run the lines into one paragraph.
 */
export async function translateLines(
  lines: string[],
  from: LanguageCode,
  to: LanguageCode,
): Promise<string[]> {
  if (from === to || lines.length === 0) return lines;
  const sent = lines.map((line) => line.replace(/\s+/g, " ").replace(/[\s.।॥]+$/u, ""));
  const together = splitLines(await translate(sent.join("\n"), from, to));
  const translated =
    together.length === lines.length
      ? together
      : await Promise.all(sent.map((line) => translate(line, from, to)));
  return translated.map((line, index) => endLike(lines[index], tidyTranslation(line)));
}

export function splitLines(text: string): string[] {
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

/** A translated sentence should end the way the original did. */
function endLike(original: string, translated: string): string {
  const ending = original.trim().match(/[?!]$/)?.[0] ?? (/[.।॥]$/u.test(original.trim()) ? "." : "");
  return translated.replace(/[\s.।॥?!]+$/u, "") + ending;
}

/**
 * Lines whose English is already checked, in the child's home language.
 * Each is translated back into English; if that no longer says the same thing, it is null.
 */
export async function explainAtHome(
  english: string[],
  homeLanguage: LanguageCode,
): Promise<(string | null)[]> {
  if (homeLanguage === "en-IN") return english;
  const explained = await translateLines(english, "en-IN", homeLanguage);
  const back = await translateLines(explained, homeLanguage, "en-IN");
  return explained.map((line, index) => (sameMeaning(english[index], back[index]) ? line : null));
}
