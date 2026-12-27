/**
 * Turns written words into "sound units", so two spellings of the same sound compare as equal. India's
 * scripts are laid out in parallel in Unicode, so each is first shifted onto Devanagari, and one small
 * table then covers all ten languages.
 */
const VIRAMA = "\u094d";

/** Letters some scripts write as one sign but which are really "consonant + no vowel". */
const SPECIAL_LETTERS: Record<string, string> = {
  "ৎ": "ত্", "ൺ": "ണ്", "ൻ": "ന്", "ർ": "ര്", "ൽ": "ല്", "ൾ": "ള്", "ൿ": "ക്",
};

const CONSONANTS: Record<string, string> = {
  क: "k", ख: "kh", ग: "g", घ: "gh", ङ: "ng",
  च: "c", छ: "ch", ज: "j", झ: "jh", ञ: "n",
  ट: "T", ठ: "Th", ड: "D", ढ: "Dh", ण: "n",
  त: "t", थ: "th", द: "d", ध: "dh", न: "n", ऩ: "n",
  प: "p", फ: "ph", ब: "b", भ: "bh", म: "m",
  य: "y", र: "r", ऱ: "r", ल: "l", ळ: "l", ऴ: "zh", व: "v",
  श: "sh", ष: "sh", स: "s", ह: "h",
  // Letters with a built-in dot (nukta) sound close enough to their plain form.
  क़: "k", ख़: "kh", ग़: "g", ज़: "j", ड़: "D", ढ़: "Dh", फ़: "ph", य़: "y",
};

/** Vowel signs → the vowel letters they stand for. */
export const VOWEL_SIGNS: Record<string, string> = {
  "ा": "आ", "ि": "इ", "ी": "ई", "ु": "उ", "ू": "ऊ", "ृ": "ऋ", "ॅ": "ऍ", "ॆ": "ऎ",
  "े": "ए", "ै": "ऐ", "ॉ": "ऑ", "ॊ": "ऒ", "ो": "ओ", "ौ": "औ",
};
/** Short and long vowels share a unit, because recognisers swap them freely. N is a nasal mark, H a breath. */
const OTHER_UNITS: Record<string, string[]> = {
  अ: ["a"], आ: ["A"], इ: ["i"], ई: ["i"], उ: ["u"], ऊ: ["u"], ऋ: ["r", "i"],
  ऍ: ["e"], ऎ: ["e"], ए: ["e"], ऐ: ["ai"], ऑ: ["o"], ऒ: ["o"], ओ: ["o"], औ: ["au"],
  "ँ": ["N"], "ं": ["N"], "॰": ["N"], "ः": ["H"],
};
const VOWEL_UNITS = new Set(["a", "A", "i", "u", "e", "ai", "o", "au"]);
const NASAL_CONSONANTS = new Set(["n", "m", "ng"]);

/** Move a character from any Indian script onto the matching Devanagari character. */
export function toDevanagari(char: string): string {
  const code = char.codePointAt(0)!;
  return code < 0x0900 || code > 0x0d7f ? char : String.fromCodePoint(0x0900 + (code % 0x80));
}

/** Split text into lower-case words, dropping punctuation and invisible joiners. */
export function tokenize(text: string): string[] {
  const plain = text.normalize("NFC").toLowerCase().replace(/[\u200b-\u200d\ufeff]/g, "");
  return plain.match(/[\p{L}\p{M}\p{N}]+/gu) ?? [];
}

export const isLatin = (token: string) => /^[a-z0-9]+$/.test(token);

/** The sounds of one word. Doubled sounds count once: "कुत्ता" and "कुता" sound alike. */
export function soundUnits(token: string): string[] {
  if (isLatin(token)) {
    // "colour" and "color" are the same word.
    return Array.from(token.replace(/our\b/, "or")).filter((letter, index, all) => letter !== all[index - 1]);
  }
  const expanded = Array.from(token, (char) => SPECIAL_LETTERS[char] ?? char).join("");
  const chars = Array.from(expanded, toDevanagari).filter((char) => char !== "\u093c");
  const units = chars.flatMap((char, index) => {
    const consonant = CONSONANTS[char];
    if (!consonant) return OTHER_UNITS[VOWEL_SIGNS[char] ?? char] ?? [];
    // A doubled letter ("त्त") is one long sound, except "ng" ("ങ്ങ"), also written nasal + g ("ംഗ").
    if (chars[index - 1] === VIRAMA && CONSONANTS[chars[index - 2]] === consonant) return consonant === "ng" ? "g" : [];
    // A nasal letter joined to a different consonant is just nasalisation: "हिन्दी" and "हिंदी".
    const next = chars[index + 1] === VIRAMA ? CONSONANTS[chars[index + 2]] : undefined;
    const nasalises = NASAL_CONSONANTS.has(consonant) && next !== undefined && next !== consonant;
    return nasalises || consonant === "ng" ? "N" : consonant;
  });
  // Bengali and Odia may write their unwritten final vowel, said "o", or not: "ভাল" and "ভালো".
  return /[\u09cb\u0b4b]$/.test(token) && units.length > 2 ? units.slice(0, -1) : units;
}

/** Latin letters that Indian scripts write with another letter's sound. */
const LATIN_SOUND: Record<string, string> = { w: "v", z: "j", q: "k", f: "p", x: "s", N: "n" };

/**
 * The bare consonants of a word, for comparing across scripts ("mango" and "मैंगो"). Vowels are dropped
 * because Indian scripts leave the commonest one unwritten, and so is the breathy "h" of kh, th, sh…
 */
export function consonantSkeleton(token: string): string {
  return soundUnits(token)
    .filter((unit) => !isVowel(unit) && unit !== "H")
    .map((unit) => LATIN_SOUND[unit] ?? LATIN_SOUND[unit[0].toLowerCase()] ?? unit[0].toLowerCase())
    .filter((unit, index, all) => unit !== all[index - 1])
    .filter((unit, index) => unit !== "h" || index === 0)
    .join("");
}

const isVowel = (unit: string) => VOWEL_UNITS.has(unit);
const isMark = (unit: string) => unit === "N" || unit === "H";

/** What it costs to add or drop one sound. A whole consonant is a big change; a nasal is not. */
const dropCost = (unit: string) => (isMark(unit) ? 0.25 : isVowel(unit) ? 0.6 : 1);

function swapCost(a: string, b: string): number {
  if (a === b || (a + b).toUpperCase() === "HH") return 0;
  // "रं" and "रङ": a nasal mark and a nasal letter are the same sound.
  if ((a === "N" && NASAL_CONSONANTS.has(b)) || (b === "N" && NASAL_CONSONANTS.has(a))) return 0.25;
  if (isMark(a) || isMark(b)) return dropCost(a) + dropCost(b);
  if (isVowel(a) && isVowel(b)) return 0.6;
  return ["s sh", "sh s", "b v", "v b"].includes(`${a} ${b}`) ? 0.6 : 1;
}

/** How different two words sound: 0 is identical, about 1 is one consonant apart (a weighted edit distance). */
export function soundDistance(a: string[], b: string[]): number {
  let previous = [0];
  for (const unit of b) previous.push(previous.at(-1)! + dropCost(unit));
  for (const unitA of a) {
    const current = [previous[0] + dropCost(unitA)];
    b.forEach((unitB, column) => {
      current.push(Math.min(
        previous[column] + swapCost(unitA, unitB),
        previous[column + 1] + dropCost(unitA),
        current[column] + dropCost(unitB),
      ));
    });
    previous = current;
  }
  return previous[b.length];
}
