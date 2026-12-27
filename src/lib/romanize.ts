/**
 * Writes Indian-language text in Latin letters by rule: "नमस्ते" → "namaste".
 *
 * The same text always gives the same reading, and nothing can appear in it that is not in
 * the text. (A model did this before; it sometimes answered with a translation instead.)
 * Spellings are the everyday ones, such as "paani" and "randu", not a scholarly scheme.
 *
 * As in scoring/sounds.ts, every script is first shifted onto Devanagari, so one table of
 * letters serves all ten. What differs between languages is in STYLES and the spelling rules.
 */
import type { LanguageCode } from "./languages.ts";
import { toDevanagari } from "./scoring/sounds.ts";

/** One written letter: a consonant with its vowel, or a vowel standing alone (no consonant). */
type Letter = {
  consonant: string;
  /** A key of VOWELS, SILENT for a consonant joined to the next one, or DROPPED. */
  vowel: string;
  nasal: string;
  breath: boolean;
};

const INHERENT = "अ";
/** Marked in the writing (्) as having no vowel. */
const SILENT = "्";
/** Written as if it had a vowel, but not pronounced: the last "a" of "कमल". */
const DROPPED = "";
const NUKTA = "़";
const VISARGA = "ः";
const CHANDRABINDU = "ँ";
const ANUSVARA = "ं";
const TIPPI = "॰"; // where Punjabi's nasal mark lands
const ADDAK = "ॱ"; // where Punjabi's doubling mark lands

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
const VOWEL_SIGNS: Record<string, string> = {
  "ा": "आ", "ि": "इ", "ी": "ई", "ु": "उ", "ू": "ऊ", "ृ": "ऋ", "ॅ": "ऍ", "ॆ": "ऎ",
  "े": "ए", "ै": "ऐ", "ॉ": "ऑ", "ॊ": "ऒ", "ो": "ओ", "ौ": "औ", "ॗ": "औ",
};

type Style = {
  /** Unwritten rule of the northern languages: some written "a" vowels are not said. */
  dropsVowels?: boolean;
  /** Spellings that replace the usual ones. */
  vowels?: Record<string, string>;
  consonants?: Record<string, string>;
  /** How "ज्ञ" is said. */
  gya: string;
  /** A nasal mark with no nasal letter to match: at the end of a word, or before "s", "h"… */
  openNasal: string;
};

const NORTHERN: Style = { dropsVowels: true, gya: "gy", openNasal: "n" };
const SOUTHERN: Style = { gya: "gn", openNasal: "m", vowels: { ऋ: "ru" } };

const STYLES: Partial<Record<LanguageCode, Style>> = {
  "hi-IN": NORTHERN,
  "pa-IN": NORTHERN,
  "mr-IN": { ...NORTHERN, gya: "dny", vowels: { ऋ: "ru" } },
  "gu-IN": { ...NORTHERN, gya: "gn", vowels: { ऋ: "ru" } },
  // Bengali says its unwritten vowel as "o", and makes no difference between long and short.
  "bn-IN": {
    dropsVowels: true,
    gya: "gy",
    openNasal: "ng",
    vowels: { अ: "o", आ: "a", ई: "i", ऊ: "u", ऐ: "oi", औ: "ou" },
    consonants: { य: "j", स: "sh" },
  },
  "od-IN": {
    gya: "gy",
    openNasal: "ng",
    vowels: { ई: "i", ऊ: "u", ऋ: "ru" },
    consonants: { य: "j" },
  },
  "kn-IN": SOUTHERN,
  "te-IN": SOUTHERN,
  "ml-IN": { ...SOUTHERN, consonants: { त: "th", ञ: "nj" } },
  "ta-IN": { ...SOUTHERN, consonants: { त: "th", ञ: "nj" } },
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
const BENGALI_OPEN_ENDING = "ছিল";

/** Letters with no place in the shared layout → how they are otherwise written. */
const UNSHARED_LETTERS: Record<string, string> = { "ৰ": "র", "ৱ": "ব", "ୱ": "ଵ" };
/** Letters that never carry a vowel (Bengali's khanda ta, Malayalam's chillus) → the plain letter. */
const BARE_LETTERS: Record<string, string> = {
  "ৎ": "ত", "ൺ": "ണ", "ൻ": "ന", "ർ": "ര", "ൽ": "ല", "ൾ": "ള", "ൿ": "ക",
};
/** Older typing makes a chillu from a plain letter, "്" and an invisible joiner. */
const OLD_CHILLU = /([ണനരലളക])്\u200d/gu;
const CHILLUS: Record<string, string> = { ണ: "ൺ", ന: "ൻ", ര: "ർ", ല: "ൽ", ള: "ൾ", ക: "ൿ" };

const INDIC_WORD = /[\u0900-\u0963\u0970-\u0d65\u0d70-\u0d7f\u200b-\u200d]+/gu;
const INDIC_DIGIT = /\p{Nd}/gu;

/** How to read `text`, in Latin letters. Text that is already in Latin letters has no reading. */
export function romanize(text: string, language: LanguageCode): string {
  const style = STYLES[language];
  if (!style) return "";
  return text
    .normalize("NFC")
    .replace(INDIC_DIGIT, digitToLatin)
    .replace(/\s*[।॥]/g, ".")
    .replace(INDIC_WORD, (word) => readWord(word, language, style))
    .trim();
}

function digitToLatin(digit: string): string {
  const code = digit.codePointAt(0)!;
  return code < 0x0900 || code > 0x0d7f ? digit : String((code % 0x80) - 0x66);
}

function readWord(written: string, language: LanguageCode, style: Style): string {
  const word = written
    .replace(OLD_CHILLU, (_, letter: string) => CHILLUS[letter])
    .replace(/[\u200b-\u200d]/g, "");
  const exception = EXCEPTIONS[language]?.[word];
  if (exception) return exception;

  const letters = toLetters(word);
  if (style.dropsVowels) dropUnsaidVowels(letters, language, word);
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
  let doubleNext = false;

  for (const char of Array.from(word, splitDot).join("")) {
    const bare = BARE_LETTERS[char];
    const shared = toDevanagari(bare ?? char);
    const last = letters.at(-1);
    if (bare) {
      letters.push({ consonant: shared, vowel: DROPPED, nasal: "", breath: false });
    } else if (CONSONANTS[shared]) {
      const letter = { consonant: shared, vowel: INHERENT, nasal: "", breath: false };
      if (doubleNext) letters.push({ ...letter, vowel: SILENT });
      doubleNext = false;
      letters.push(letter);
    } else if (VOWELS[shared]) {
      letters.push({ consonant: "", vowel: shared, nasal: "", breath: false });
    } else if (shared === ADDAK) {
      doubleNext = true;
    } else if (!last) {
      continue; // A stray mark with nothing to sit on.
    } else if (shared === NUKTA) {
      last.consonant += NUKTA;
    } else if (shared === SILENT) {
      last.vowel = SILENT;
    } else if (VOWEL_SIGNS[shared]) {
      last.vowel = VOWEL_SIGNS[shared];
    } else if (shared === ANUSVARA || shared === CHANDRABINDU || shared === TIPPI) {
      last.nasal = shared;
    } else if (shared === VISARGA) {
      last.breath = true;
    }
  }
  return letters;
}

/** After these, a joined pair of consonants cannot be said without a vowel: "मित्र" → "mitra". */
const NEEDS_VOWEL = new Set(["य", "र", "व", "ल", "न", "म"]);

/**
 * Finds the "a" vowels that are written but not said, from the last letter back: "कमल" is
 * "kamal" and "बकरी" is "bakri". One is dropped at the end of a word, or in the middle when
 * the letters on both sides have vowels to lean on.
 */
function dropUnsaidVowels(letters: Letter[], language: LanguageCode, word: string) {
  const isBengali = language === "bn-IN";
  if (isBengali && (BENGALI_OPEN_WORDS.has(word) || word.endsWith(BENGALI_OPEN_ENDING))) return;

  for (let index = letters.length - 1; index > 0; index--) {
    const letter = letters[index];
    const before = letters[index - 1];
    const after = letters[index + 1];
    if (!letter.consonant || letter.vowel !== INHERENT || letter.breath) continue;

    const joined = before.vowel === SILENT;
    if (!after) {
      // Marathi writes a nasal mark on a final "a" that is said as a plain vowel: "घरं".
      if (letter.nasal) {
        letter.nasal = "";
        continue;
      }
      const doubled = joined && before.consonant === letter.consonant;
      const open = isBengali
        ? joined || (letter.consonant === "ह" && before.nasal !== "")
        : (joined && !doubled && NEEDS_VOWEL.has(letter.consonant)) ||
          (letter.consonant === "य" && (before.vowel === "इ" || before.vowel === "ई"));
      if (!open) letter.vowel = DROPPED;
    } else if (
      !joined &&
      !letter.nasal &&
      after.consonant &&
      after.consonant !== letter.consonant &&
      after.vowel !== SILENT &&
      after.vowel !== DROPPED
    ) {
      letter.vowel = DROPPED;
    }
  }
}

const NASALS = new Set(["ङ", "ञ", "ण", "न", "ऩ", "म"]);
const LIPS = new Set(["प", "फ", "ब", "भ", "म"]);

function spellConsonant(letters: Letter[], index: number, language: LanguageCode, style: Style): string {
  const { consonant, vowel } = letters[index];
  if (!consonant) return "";
  const before = letters[index - 1];
  const after = letters[index + 1];
  const joinedTo = vowel === SILENT ? after?.consonant : undefined;
  const joinedFrom = before?.vowel === SILENT ? before.consonant : undefined;

  if (consonant === "ज" && joinedTo === "ञ") return "";
  if (consonant === "ञ" && joinedFrom === "ज") return style.gya;

  if (language === "ta-IN" || language === "ml-IN") {
    const special = spellSouthern(letters, index, language, joinedTo, joinedFrom);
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

  const spelling = spell(consonant, style);
  if (!joinedTo) return spelling;
  const next = spell(joinedTo, style);
  // A doubled sound is written with one extra letter: "cch", "tth", not "chch", "thth".
  if (joinedTo === "छ" && consonant === "च") return "c";
  return next === spelling || next === `${spelling}h` ? spelling[0] : spelling;
}

function spell(consonant: string, style: Style): string {
  const plain = consonant[0];
  if (consonant.length > 1 && DOTTED[plain]) return DOTTED[plain];
  return style.consonants?.[plain] ?? CONSONANTS[plain];
}

/** Tamil writes one letter for a hard and a soft sound; its place in the word tells which. */
const TAMIL_SOUNDS: Record<string, { first: string; soft: string; afterNasal: string; hard: string }> = {
  क: { first: "k", soft: "g", afterNasal: "g", hard: "k" },
  च: { first: "s", soft: "s", afterNasal: "j", hard: "ch" },
  ट: { first: "t", soft: "d", afterNasal: "d", hard: "t" },
  त: { first: "th", soft: "dh", afterNasal: "dh", hard: "th" },
  प: { first: "p", soft: "b", afterNasal: "b", hard: "p" },
};

/** Sounds that Tamil and Malayalam write in their own way. Null means the usual rules apply. */
function spellSouthern(
  letters: Letter[],
  index: number,
  language: LanguageCode,
  joinedTo: string | undefined,
  joinedFrom: string | undefined,
): string | null {
  const { consonant, vowel } = letters[index];
  const isTamil = language === "ta-IN";

  // The hard "r": "காற்று" → "kaatru", "മാറ്റം" → "maattam", "மூன்று" → "moondru", "എന്റെ" → "ente".
  if (consonant === "ऱ") {
    if (joinedTo === "ऱ") return "t";
    if (joinedFrom === "ऱ") return isTamil ? "r" : "t";
    if (joinedFrom === "न" || joinedFrom === "ऩ") return isTamil ? "dr" : "t";
    return "r";
  }
  if (consonant === "ङ") return joinedFrom === "ङ" ? "g" : joinedTo ? "n" : "ng";
  if (consonant === "ञ") {
    if (joinedTo === "ञ") return "";
    return joinedTo ? "n" : "nj";
  }

  if (!isTamil) {
    if (consonant === "ट" && !joinedTo && index > 0 && (!joinedFrom || joinedFrom === "ण")) return "d";
    if (consonant === "प" && joinedFrom === "म") return "b";
    return null;
  }

  const sounds = TAMIL_SOUNDS[consonant];
  if (!sounds) return null;
  if (joinedTo === consonant) return sounds.hard[0];
  if (joinedTo && TAMIL_SOUNDS[joinedTo]) return sounds.hard;
  if (index === 0) return sounds.first;
  // With no vowel after it, at the end of a word: "வழியைக்" → "vazhiyaik".
  if (vowel === SILENT && !joinedTo) return sounds.hard;
  if (joinedFrom && NASALS.has(joinedFrom)) return sounds.afterNasal;
  // Hard after another hard consonant ("வெட்கம்"), soft after a vowel or a flowing one ("செய்து").
  const afterHard = joinedFrom !== undefined && (joinedFrom in TAMIL_SOUNDS || "ऱसषजह".includes(joinedFrom));
  return afterHard ? sounds.hard : sounds.soft;
}

/** Long vowels that are written short when they end a word: "paani", not "paanee". */
const SHORT_ENDINGS: Record<string, string> = { aa: "a", ee: "i", oo: "u" };

function spellVowel(letters: Letter[], index: number, language: LanguageCode, style: Style): string {
  const { vowel, nasal, breath } = letters[index];
  const after = letters[index + 1];
  const isLast = !after;

  let spelling: string;
  if (vowel === DROPPED) return "";
  if (vowel === SILENT) {
    // Malayalam ends such words with a light "u": "ഒന്ന്" → "onnu".
    spelling = isLast && language === "ml-IN" ? "u" : "";
  } else {
    spelling = style.vowels?.[vowel] ?? VOWELS[vowel];
  }

  const northern = style.dropsVowels ?? false;
  if (isLast && northern && !nasal) spelling = SHORT_ENDINGS[spelling] ?? spelling;
  // "में" is always written "mein".
  if (isLast && nasal && spelling === "e" && northern) spelling = "ei";
  // A glide between two vowels, so "लिए" ("liye") is not read as the English "lie".
  if (northern && after && !after.consonant && after.vowel === "ए" && /[aie]$/.test(spelling) && language !== "bn-IN") {
    spelling = spelling === "ee" ? "iy" : `${spelling}y`;
  }

  return spelling + spellNasal(letters[index], after?.consonant, style) + (breath && isLast ? "h" : "");
}

function spellNasal({ nasal, vowel }: Letter, next: string | undefined, style: Style): string {
  if (!nasal) return "";
  if (nasal === CHANDRABINDU) return next && LIPS.has(next[0]) ? "m" : "n";
  if (!next) return style.openNasal;
  if (LIPS.has(next[0])) return "m";
  // "सिंह" → "singh", but "ਮੀਂਹ" → "meenh".
  if (next[0] === "ह" && vowel === "इ" && style.openNasal === "n") return "ng";
  return /^[कखगघचछजझटठडढतथदधन]/.test(next) ? "n" : style.openNasal;
}
