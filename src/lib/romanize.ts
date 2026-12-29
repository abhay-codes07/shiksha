/**
 * Writes Indian-language text in Latin letters by rule, in everyday spellings: "नमस्ते" → "namaste".
 * Nothing can appear in a reading that is not in the text; a model sometimes answered with a translation.
 * Every script is first shifted onto Devanagari. What differs between languages is in STYLES and the rules.
 */
import type { LanguageCode } from "./languages.ts";
import { digitToLatin } from "./numbers.ts";
import { toDevanagari, VOWEL_SIGNS } from "./sounds.ts";

/** One written letter: a consonant with its vowel, or a vowel standing alone (no consonant). */
export type Letter = { consonant: string; vowel: string; nasal: string; breath: boolean };

/** Vowels: the unwritten "a"; none, marked in the writing (्); and written but not said ("कमल" is "kamal"). */
export const INHERENT = "अ", SILENT = "्", DROPPED = "";
export const NUKTA = "़";
const VISARGA = "ः", CHANDRABINDU = "ँ";
/** Where Punjabi's doubling mark lands. */
const ADDAK = "ॱ";

const CONSONANTS: Record<string, string> = {
  क: "k", ख: "kh", ग: "g", घ: "gh", ङ: "ng",
  च: "ch", छ: "chh", ज: "j", झ: "jh", ञ: "ny",
  ट: "t", ठ: "th", ड: "d", ढ: "dh", ण: "n",
  त: "t", थ: "th", द: "d", ध: "dh", न: "n", ऩ: "n",
  प: "p", फ: "ph", ब: "b", भ: "bh", म: "m",
  य: "y", र: "r", ऱ: "r", ल: "l", ळ: "l", ऴ: "zh", व: "v",
  श: "sh", ष: "sh", स: "s", ह: "h",
};
/** Letters that a dot underneath turns into another sound; the rest keep their own. */
const DOTTED: Record<string, string> = { ज: "z", फ: "f", स: "sh", य: "y" };
const VOWELS: Record<string, string> = {
  अ: "a", आ: "aa", इ: "i", ई: "ee", उ: "u", ऊ: "oo", ऋ: "ri",
  ऍ: "e", ऎ: "e", ए: "e", ऐ: "ai", ऑ: "o", ऒ: "o", ओ: "o", औ: "au",
};
const SIGNS: Record<string, string> = { ...VOWEL_SIGNS, "ॗ": "औ" };

type Style = {
  /** Northern languages leave some written "a" vowels unsaid. */
  dropsVowels?: boolean;
  /** How "ज्ञ" is said. */
  gya: string;
  /** A nasal mark with no nasal letter to match: at the end of a word, or before "s", "h"… */
  openNasal: string;
  /** Spellings that replace the usual ones. */
  letters?: Record<string, string>;
};
const NORTHERN: Style = { dropsVowels: true, gya: "gy", openNasal: "n" };
const SOUTHERN: Style = { gya: "gn", openNasal: "m", letters: { ऋ: "ru" } };
const FAR_SOUTHERN: Style = { ...SOUTHERN, letters: { ऋ: "ru", त: "th", ञ: "nj" } };
const STYLES: Partial<Record<LanguageCode, Style>> = {
  "hi-IN": NORTHERN,
  "pa-IN": NORTHERN,
  "mr-IN": { ...NORTHERN, gya: "dny", letters: { ऋ: "ru" } },
  "gu-IN": { ...NORTHERN, gya: "gn", letters: { ऋ: "ru" } },
  // Bengali says its unwritten vowel as "o", and makes no difference between long and short.
  "bn-IN": {
    dropsVowels: true, gya: "gy", openNasal: "ng",
    letters: { अ: "o", आ: "a", ई: "i", ऊ: "u", ऐ: "oi", औ: "ou", य: "j", स: "sh" },
  },
  "od-IN": { gya: "gy", openNasal: "ng", letters: { ई: "i", ऊ: "u", ऋ: "ru", य: "j" } },
  "kn-IN": SOUTHERN,
  "te-IN": SOUTHERN,
  "ml-IN": FAR_SOUTHERN,
  "ta-IN": FAR_SOUTHERN,
};

/** Whole words whose usual reading breaks the rules. */
const EXCEPTIONS: Partial<Record<LanguageCode, Record<string, string>>> = {
  "hi-IN": { वह: "woh", यह: "yeh", माँ: "maa", मां: "maa", बैंगनी: "baingani", आइसक्रीम: "aaiskreem" },
  "mr-IN": { आईस्क्रीम: "aaiskreem" },
  "pa-IN": { ਮਾਂ: "maa", ਦੋਸਤ: "dost", ਪਿਆਰ: "pyaar", ਬ੍ਰੈੱਡ: "bred", ਆਈਸਕ੍ਰੀਮ: "aaiskreem" },
  "gu-IN": { મા: "maa", ચા: "chaa", આઈસ્ક્રીમ: "aaiskreem" },
  "bn-IN": { আইসক্রিম: "aiskrim" },
  "od-IN": { ଆଇସକ୍ରିମ: "aaiskrim" },
};
/** Bengali words that do say their last, unwritten vowel, as do all that end in "ছিল". */
const BENGALI_OPEN_WORDS = new Set(
  "গেল এল হল দিল নিল বলল করল বড় ছোট কত যত তত এত মত কেন যেন ভাল আছ শুভ".normalize("NFC").split(" "),
);

/** Letters with no place in the shared layout → how they are otherwise written. */
const UNSHARED_LETTERS: Record<string, string> = { "ৰ": "র", "ৱ": "ব", "ୱ": "ଵ" };
/** Letters that never carry a vowel (Bengali's khanda ta, Malayalam's chillus) → the plain letter. */
const BARE_LETTERS: Record<string, string> = {
  "ৎ": "ত", "ൺ": "ണ", "ൻ": "ന", "ർ": "ര", "ൽ": "ല", "ൾ": "ള", "ൿ": "ക",
};
const CHILLUS: Record<string, string> = { ണ: "ൺ", ന: "ൻ", ര: "ർ", ല: "ൽ", ള: "ൾ", ക: "ൿ" };

export const INDIC_WORD = /[\u0900-\u0963\u0970-\u0d65\u0d70-\u0d7f\u200b-\u200d]+/gu;

/** How to read `text`, in Latin letters. Text that is already in Latin letters has no reading. */
export function romanize(text: string, language: LanguageCode): string {
  const style = STYLES[language];
  if (!style) return "";
  return text
    .normalize("NFC")
    .replace(/\p{Nd}/gu, digitToLatin)
    .replace(/\s*[।॥]/g, ".")
    .replace(INDIC_WORD, (word) => readWord(word, language, style))
    .trim();
}

/** A word without invisible characters. */
const plainWord = (written: string) => written
  // Older typing makes a chillu from a plain letter, "്" and an invisible joiner.
  .replace(/([ണനരലളക])്\u200d/gu, (_, letter: string) => CHILLUS[letter])
  .replace(/[\u200b-\u200d]/g, "");

/** The letters of one word, on the shared Devanagari layout, with the vowels that are not said marked as dropped. */
export function saidLetters(written: string, language: LanguageCode): Letter[] {
  const word = plainWord(written);
  const letters = toLetters(word);
  const saysAll = language === "bn-IN" && (BENGALI_OPEN_WORDS.has(word) || word.endsWith("ছিল"));
  if (STYLES[language]?.dropsVowels && !saysAll) dropUnsaidVowels(letters, language);
  return letters;
}

function readWord(written: string, language: LanguageCode, style: Style): string {
  const exception = EXCEPTIONS[language]?.[plainWord(written)];
  if (exception) return exception;

  const letters = saidLetters(written, language);
  return letters
    .map((_, index) => spellConsonant(letters, index, language, style) + spellVowel(letters, index, language, style))
    .join("");
}

/** Some scripts have one character for a dotted letter ("ੜ"); this makes it a letter and its dot. */
function splitDot(char: string): string {
  const plain = UNSHARED_LETTERS[char] ?? char;
  const shared = toDevanagari(plain);
  // For exactly these letters, NFC is the form with the dot apart.
  return shared >= "\u0958" && shared <= "\u095f" ? shared.normalize("NFC") : plain;
}

function toLetters(word: string): Letter[] {
  const letters: Letter[] = [];
  const add = (consonant: string, vowel: string) => letters.push({ consonant, vowel, nasal: "", breath: false });
  let doubleNext = false;

  for (const char of Array.from(word, splitDot).join("")) {
    const bare = BARE_LETTERS[char];
    const shared = toDevanagari(bare ?? char);
    const last = letters.at(-1);
    if (bare) add(shared, DROPPED);
    else if (CONSONANTS[shared]) {
      if (doubleNext) add(shared, SILENT);
      doubleNext = false;
      add(shared, INHERENT);
    } else if (VOWELS[shared]) add("", shared);
    else if (shared === ADDAK) doubleNext = true;
    else if (!last) continue; // A stray mark with nothing to sit on.
    else if (shared === NUKTA) last.consonant += NUKTA;
    else if (shared === SILENT) last.vowel = SILENT;
    else if (SIGNS[shared]) last.vowel = SIGNS[shared];
    else if ("ंँ॰".includes(shared)) last.nasal = shared; // The last is where Punjabi's nasal mark lands.
    else if (shared === VISARGA) last.breath = true;
  }
  return letters;
}

/**
 * Drops the "a" vowels that are written but not said, from the last letter back: at the end of a word
 * ("कमल" is "kamal"), or in the middle when the letters on both sides have vowels to lean on ("बकरी" is "bakri").
 */
function dropUnsaidVowels(letters: Letter[], language: LanguageCode) {
  for (let index = letters.length - 1; index > 0; index--) {
    const letter = letters[index];
    const before = letters[index - 1];
    const after = letters[index + 1];
    const { consonant } = letter;
    if (!consonant || letter.vowel !== INHERENT || letter.breath) continue;

    const joined = before.vowel === SILENT;
    if (after) {
      const leans = after.consonant && after.consonant !== consonant && after.vowel !== SILENT && after.vowel !== DROPPED;
      if (leans && !joined && !letter.nasal) letter.vowel = DROPPED;
    } else if (letter.nasal) {
      letter.nasal = ""; // Marathi writes a nasal mark on a final "a" that is said as a plain vowel: "घरं".
    } else {
      // Some joined pairs cannot be said without a vowel: "मित्र" → "mitra".
      const open = language === "bn-IN"
        ? joined || (consonant === "ह" && before.nasal !== "")
        : (joined && before.consonant !== consonant && "यरवलनम".includes(consonant)) ||
          (consonant === "य" && "इई".includes(before.vowel || "-"));
      if (!open) letter.vowel = DROPPED;
    }
  }
}

function spellConsonant(letters: Letter[], index: number, language: LanguageCode, style: Style): string {
  const { consonant, vowel } = letters[index];
  if (!consonant) return "";
  const before = letters[index - 1];
  const joinedTo = vowel === SILENT ? letters[index + 1]?.consonant : undefined;
  const joinedFrom = before?.vowel === SILENT ? before.consonant : undefined;

  if (consonant === "ज" && joinedTo === "ञ") return "";
  if (consonant === "ञ" && joinedFrom === "ज") return style.gya;
  if (language === "ta-IN" || language === "ml-IN") {
    const special = spellSouthern(letters[index], index, language === "ta-IN", joinedTo, joinedFrom);
    if (special !== null) return special;
  }
  // Before another consonant "ng" and "ny" are only an "n": "রঙ্গ" → "rongo", "पञ्च" → "panch".
  if (joinedTo && joinedTo !== consonant && (consonant === "ङ" || consonant === "ञ")) return "n";
  if (language === "bn-IN") {
    if (consonant === `ड${NUKTA}` || consonant === `ढ${NUKTA}`) return "r";
    if (consonant === "य" && joinedFrom && joinedFrom !== "र") return "y";
    // "sh", except where it runs into the next consonant: "নমস্কার" → "nomoskar".
    if (consonant === "स" && joinedTo && joinedTo !== "स") return "s";
  }

  const spell = (letter: string) =>
    (letter.length > 1 && DOTTED[letter[0]]) || (style.letters?.[letter[0]] ?? CONSONANTS[letter[0]]);
  const spelling = spell(consonant);
  if (!joinedTo) return spelling;
  // A doubled sound is written with one extra letter: "cch", "tth", not "chch", "thth".
  if (joinedTo === "छ" && consonant === "च") return "c";
  return [spelling, `${spelling}h`].includes(spell(joinedTo)) ? spelling[0] : spelling;
}

/** Tamil writes one letter for hard and soft sounds: [first in the word, soft, after a nasal, hard]. */
export const TAMIL_SOUNDS: Record<string, [string, string, string, string]> = {
  क: ["k", "g", "g", "k"], च: ["s", "s", "j", "ch"], ट: ["t", "d", "d", "t"], त: ["th", "dh", "dh", "th"], प: ["p", "b", "b", "p"],
};

/** Sounds that Tamil and Malayalam write in their own way. Null means the usual rules apply. */
export function spellSouthern({ consonant, vowel }: Letter, index: number, isTamil: boolean, joinedTo?: string, joinedFrom?: string) {
  // The hard "r": "காற்று" → "kaatru", "മാറ്റം" → "maattam", "மூன்று" → "moondru", "എന്റെ" → "ente".
  if (consonant === "ऱ") {
    if (joinedTo === "ऱ") return "t";
    if (joinedFrom === "ऱ") return isTamil ? "r" : "t";
    return joinedFrom === "न" || joinedFrom === "ऩ" ? (isTamil ? "dr" : "t") : "r";
  }
  if (consonant === "ङ") return joinedFrom === "ङ" ? "g" : joinedTo ? "n" : "ng";
  if (consonant === "ञ") return joinedTo === "ञ" ? "" : joinedTo ? "n" : "nj";
  if (!isTamil) {
    if (consonant === "ट" && !joinedTo && index > 0 && (!joinedFrom || joinedFrom === "ण")) return "d";
    return consonant === "प" && joinedFrom === "म" ? "b" : null;
  }

  if (!TAMIL_SOUNDS[consonant]) return null;
  const [first, soft, afterNasal, hard] = TAMIL_SOUNDS[consonant];
  if (joinedTo === consonant) return hard[0];
  if (joinedTo && TAMIL_SOUNDS[joinedTo]) return hard;
  if (index === 0) return first;
  // With no vowel after it, at the end of a word: "வழியைக்" → "vazhiyaik".
  if (vowel === SILENT && !joinedTo) return hard;
  if (!joinedFrom) return soft;
  if ("ङञणनऩम".includes(joinedFrom)) return afterNasal;
  // Hard after another hard consonant ("வெட்கம்"), soft after a flowing one ("செய்து").
  return joinedFrom in TAMIL_SOUNDS || "ऱसषजह".includes(joinedFrom) ? hard : soft;
}

/** Long vowels that are written short when they end a word: "paani", not "paanee". */
const SHORT_ENDINGS: Record<string, string> = { aa: "a", ee: "i", oo: "u" };

function spellVowel(letters: Letter[], index: number, language: LanguageCode, style: Style): string {
  const { vowel, nasal, breath } = letters[index];
  const after = letters[index + 1];
  if (vowel === DROPPED) return "";
  // Malayalam ends a word on a light "u" where no vowel is written: "ഒന്ന്" → "onnu".
  let spelling = vowel === SILENT ? (!after && language === "ml-IN" ? "u" : "") : (style.letters?.[vowel] ?? VOWELS[vowel]);

  if (style.dropsVowels && !after) {
    if (!nasal) spelling = SHORT_ENDINGS[spelling] ?? spelling;
    else if (spelling === "e") spelling = "ei"; // "में" is always written "mein".
  }
  // A glide between two vowels, so "लिए" ("liye") is not read as the English "lie".
  if (style.dropsVowels && language !== "bn-IN" && after && !after.consonant && after.vowel === "ए" && /[aie]$/.test(spelling)) {
    spelling = spelling === "ee" ? "iy" : `${spelling}y`;
  }
  return spelling + spellNasal(letters[index], after?.consonant, style) + (breath && !after ? "h" : "");
}

function spellNasal({ nasal, vowel }: Letter, next: string | undefined, style: Style): string {
  if (!nasal) return "";
  if (next && "पफबभम".includes(next[0])) return "m";
  if (nasal === CHANDRABINDU) return "n";
  if (!next) return style.openNasal;
  // "सिंह" → "singh", but "ਮੀਂਹ" → "meenh".
  if (next[0] === "ह" && vowel === "इ" && style.openNasal === "n") return "ng";
  return /^[कखगघचछजझटठडढतथदधन]/.test(next) ? "n" : style.openNasal;
}
