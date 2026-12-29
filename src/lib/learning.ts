import type { LanguageCode } from "./languages.ts";

/** The languages a child has chosen to learn, in the order they chose them, and the one they are learning now. */
export type Learning = { learnLanguages: LanguageCode[]; learnLanguage: LanguageCode };

/** Every chosen language. A profile saved before there could be several only has the current one. */
export function chosenLanguages({ learnLanguages, learnLanguage }: Learning): LanguageCode[] {
  return learnLanguages.includes(learnLanguage) ? learnLanguages : [...learnLanguages, learnLanguage];
}

/** Adds a language and starts on it, or drops one. The last one cannot be dropped, as there would be nothing to learn. */
export function toggleLanguage(learning: Learning, code: LanguageCode): Learning {
  const chosen = chosenLanguages(learning);
  if (!chosen.includes(code)) return { learnLanguages: [...chosen, code], learnLanguage: code };
  const rest = chosen.filter((other) => other !== code);
  if (rest.length === 0) return { learnLanguages: chosen, learnLanguage: code };
  return { learnLanguages: rest, learnLanguage: code === learning.learnLanguage ? rest[0] : learning.learnLanguage };
}
