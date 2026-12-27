/**
 * Turns written words into "sound units" so two spellings of the same sound compare as equal.
 *
 * The scripts of India's languages are laid out in parallel in Unicode: the letter "ka" sits at
 * the same position in the Devanagari, Bengali, Tamil, Telugu… blocks. So every script is first
 * shifted onto Devanagari, and one small table then covers all ten Indian languages.
 */

const DEVANAGARI_START = 0x0900;
const FIRST_INDIC_BLOCK = 0x0900;
const LAST_INDIC_BLOCK_END = 0x0d7f;
const BLOCK_SIZE = 0x80;

const VIRAMA = "\u094d";
const NUKTA = "\u093c";

/** Letters some scripts write as one sign but which are really "consonant + no vowel". */
const SPECIAL_LETTERS: Record<string, string> = {
  "ৎ": "ত্", // Bengali khanda ta
  "ൺ": "ണ്", "ൻ": "ന്", "ർ": "ര്", "ൽ": "ല്", "ൾ": "ള്", "ൿ": "ക്", // Malayalam chillus
};

/** Sounds that are written many ways and are easy for a recogniser to add or drop. */
export const LIGHT_UNITS = new Set(["N", "H"]);
export const VOWEL_UNITS = new Set(["a", "A", "i", "u", "e", "ai", "o", "au"]);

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

/** Short and long forms share a unit: recognisers swap them freely. */
const VOWELS: Record<string, string[]> = {
  अ: ["a"], आ: ["A"], इ: ["i"], ई: ["i"], उ: ["u"], ऊ: ["u"], ऋ: ["r", "i"],
  ऍ: ["e"], ऎ: ["e"], ए: ["e"], ऐ: ["ai"], ऑ: ["o"], ऒ: ["o"], ओ: ["o"], औ: ["au"],
  "ा": ["A"], "ि": ["i"], "ी": ["i"], "ु": ["u"], "ू": ["u"], "ृ": ["r", "i"],
  "ॅ": ["e"], "ॆ": ["e"], "े": ["e"], "ै": ["ai"], "ॉ": ["o"], "ॊ": ["o"], "ो": ["o"], "ौ": ["au"],
};

const MARKS: Record<string, string> = {
  "ँ": "N", "ं": "N", "॰": "N", // nasal marks (the last is where Punjabi's tippi lands)
  "ः": "H",
};

const NASAL_CONSONANTS = new Set(["n", "m", "ng"]);
const LATIN_VOWELS = new Set(["a", "e", "i", "o", "u"]);

/** Move a character from any Indian script onto the matching Devanagari character. */
export function toDevanagari(char: string): string {
  const code = char.codePointAt(0)!;
  if (code < FIRST_INDIC_BLOCK || code > LAST_INDIC_BLOCK_END) return char;
  return String.fromCodePoint(DEVANAGARI_START + (code % BLOCK_SIZE));
}

/** Split text into lower-case words, dropping punctuation and invisible joiners. */
export function tokenize(text: string): string[] {
  return text
    .normalize("NFC")
    .toLowerCase()
    .replace(/[\u200b-\u200d\ufeff]/g, "")
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, " ")
    .trim()
    .split(" ")
    .filter(Boolean);
}

export function isLatin(token: string): boolean {
  return /^[a-z0-9]+$/.test(token);
}

function latinUnits(token: string): string[] {
  // "colour" and "color" are the same word.
  return Array.from(token.replace(/our\b/, "or"));
}

function indicUnits(token: string): string[] {
  const expanded = Array.from(token, (char) => SPECIAL_LETTERS[char] ?? char).join("");
  const chars = Array.from(expanded, toDevanagari).filter((char) => char !== NUKTA);
  const units: string[] = [];

  chars.forEach((char, index) => {
    const consonant = CONSONANTS[char];
    // A doubled letter ("त्त") is one long sound; recognisers write it both ways.
    const doubled =
      chars[index - 1] === VIRAMA && consonant && CONSONANTS[chars[index - 2]] === consonant;
    // A doubled "ng" ("ങ്ങ") is the exception: it is also written nasal + g ("ംഗ").
    if (doubled && consonant === "ng") units.push("g");
    if (doubled) return;
    if (consonant) {
      // "हिन्दी" and "हिंदी": a nasal letter joined to the next consonant is just nasalisation.
      // (But "म्म" is a doubled m, not nasalisation.)
      const next = chars[index + 1] === VIRAMA ? CONSONANTS[chars[index + 2]] : undefined;
      const nasalises = NASAL_CONSONANTS.has(consonant) && next !== undefined && next !== consonant;
      // The "ng" letter is the same nasal sound even on its own: "রঙ" and "রং".
      units.push(nasalises || consonant === "ng" ? "N" : consonant);
    } else if (VOWELS[char]) {
      units.push(...VOWELS[char]);
    } else if (MARKS[char]) {
      units.push(MARKS[char]);
    }
  });
  // Bengali and Odia say their unwritten vowel as "o", and may write it at the end or not:
  // "ଆମ୍ବ" and "ଆମ୍ବୋ", "ভাল" and "ভালো".
  if (/[\u09cb\u0b4b]$/.test(token) && units.length > 2) units.pop();
  return units;
}

/** The sounds of one word. Doubled sounds count once: "कुत्ता" and "कुता" sound alike. */
export function soundUnits(token: string): string[] {
  if (!isLatin(token)) return indicUnits(token);
  const letters = latinUnits(token);
  return letters.filter((letter, index) => letter !== letters[index - 1]);
}

/** Latin letters that Indian scripts write with another letter's sound. */
const LATIN_SOUND: Record<string, string> = { w: "v", z: "j", q: "k", f: "p", x: "s" };

/**
 * The bare consonants of a word, for comparing across scripts ("mango" and "मैंगो").
 * Vowels are dropped because Indian scripts leave the commonest one unwritten.
 */
export function consonantSkeleton(token: string): string {
  const consonants = soundUnits(token)
    .filter((unit) => !isVowel(unit) && unit !== "H")
    .map((unit) => (unit === "N" ? "n" : unit.toLowerCase()))
    // Drop the breathy "h" of kh, th, sh… which Latin spellings add and omit freely.
    .map((unit) => (unit.length > 1 ? unit[0] : unit))
    .map((unit) => LATIN_SOUND[unit] ?? unit);
  const merged = consonants.filter((unit, index) => unit !== consonants[index - 1]);
  // In Latin spelling an "h" after a consonant is that same breathy sound.
  return merged.filter((unit, index) => !(unit === "h" && index > 0)).join("");
}

function isVowel(unit: string): boolean {
  return VOWEL_UNITS.has(unit) || LATIN_VOWELS.has(unit);
}

/** What it costs to add or drop one sound. A whole consonant is a big change; a nasal is not. */
function dropCost(unit: string): number {
  if (LIGHT_UNITS.has(unit)) return 0.25;
  return isVowel(unit) ? 0.6 : 1;
}

const NEAR_CONSONANTS = new Set(["s|sh", "sh|s", "b|v", "v|b"]);

function isNasalPair(mark: string, letter: string): boolean {
  return mark === "N" && NASAL_CONSONANTS.has(letter);
}

function swapCost(a: string, b: string): number {
  if (a === b) return 0;
  if ((a === "H" && b === "h") || (a === "h" && b === "H")) return 0;
  // "रं" and "रङ": a nasal mark and a nasal letter are the same sound.
  if (isNasalPair(a, b) || isNasalPair(b, a)) return 0.25;
  if (LIGHT_UNITS.has(a) || LIGHT_UNITS.has(b)) return dropCost(a) + dropCost(b);
  if (isVowel(a) && isVowel(b)) return 0.6;
  if (NEAR_CONSONANTS.has(`${a}|${b}`)) return 0.6;
  return 1;
}

/**
 * How different two words sound: 0 is identical, about 1 is "one consonant apart".
 * A weighted edit distance over sound units.
 */
export function soundDistance(a: string[], b: string[]): number {
  let previous = [0];
  for (const unit of b) previous.push(previous[previous.length - 1] + dropCost(unit));

  for (const unitA of a) {
    const current = [previous[0] + dropCost(unitA)];
    b.forEach((unitB, column) => {
      current.push(
        Math.min(
          previous[column] + swapCost(unitA, unitB),
          previous[column + 1] + dropCost(unitA),
          current[column] + dropCost(unitB),
        ),
      );
    });
    previous = current;
  }
  return previous[b.length];
}
