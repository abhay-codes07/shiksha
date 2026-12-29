/**
 * Writes how a word sounds in the letters a child already reads at home: "कुत्ता" for a Tamil child is
 * "குத்தா". By rule, like romanize.ts, so nothing can appear that is not in the word. Some scripts have no
 * letter for a sound (Tamil writes "k" and "g" alike), and there the nearest letter is used.
 */
import type { LanguageCode } from "./languages.ts";
import { digitToLatin } from "./numbers.ts";
import { DROPPED, INDIC_WORD, INHERENT, type Letter, NUKTA, saidLetters, SILENT, spellSouthern, TAMIL_SOUNDS } from "./romanize.ts";
import { VOWEL_SIGNS } from "./sounds.ts";

type IndianLanguage = Exclude<LanguageCode, "en-IN">;

/** Where each script starts in Unicode. All are laid out like Devanagari, so a letter only has to be shifted. */
const SCRIPT_START: Record<IndianLanguage, number> = {
  "hi-IN": 0x0900, "mr-IN": 0x0900, "bn-IN": 0x0980, "pa-IN": 0x0a00, "gu-IN": 0x0a80, "od-IN": 0x0b00,
  "ta-IN": 0x0b80, "te-IN": 0x0c00, "kn-IN": 0x0c80, "ml-IN": 0x0d00,
};
const oneOf = (...languages: IndianLanguage[]) => new Set<LanguageCode>(languages);
/** Readers of these leave out a final "a" by themselves, so a word that ends in a bare consonant needs no mark. */
const DROPS_FINAL_A = oneOf("hi-IN", "mr-IN", "gu-IN", "pa-IN", "bn-IN");
/** Here a dot above, or a small circle, is read as the nasal of the next letter. Elsewhere it is always "m" or "ng". */
const HAS_NASAL_MARK = oneOf("hi-IN", "mr-IN", "gu-IN", "pa-IN", "te-IN", "kn-IN");
/** Here the nasal mark is said "ng" when there is no next letter to match. In Hindi that is only before "h". */
const SAYS_NG = oneOf("hi-IN", "bn-IN", "od-IN");
const SOUTHERN = oneOf("ta-IN", "te-IN", "kn-IN", "ml-IN");

/** Common words that are not said the way they are written. "माँ" would otherwise become Tamil's word for a deer. */
const SAID_AS: Partial<Record<LanguageCode, Record<string, string>>> = {
  "hi-IN": { माँ: "मा", मां: "मा", वह: "वो", यह: "ये" },
  "pa-IN": { ਮਾਂ: "ਮਾ" },
};
/** How "ज्ञ" is said. */
const GYA: Partial<Record<LanguageCode, [string, string]>> = { "hi-IN": ["ग", "य"], "pa-IN": ["ग", "य"], "bn-IN": ["ग", "य"], "od-IN": ["ग", "य"], "mr-IN": ["द", "न"] };

/** The sounds of a Tamil or Malayalam letter, which depend on its neighbours, as separate Devanagari letters. */
const SOUTHERN_SOUNDS: Record<string, string> = {
  k: "क", g: "ग", s: "स", j: "ज", ch: "च", t: "ट", d: "ड", th: "त", dh: "द", p: "प", b: "ब", r: "र",
};

/** Letters a script does not have, or does not use for that sound → the ones it uses instead. */
const swaps = (pairs: string) => Object.fromEntries(pairs.split(" ").map((pair) => pair.split("=")));
const NO_SHORT_E = "ऎ=ए ऒ=ओ";
const NO_ENGLISH_VOWELS = "ऍ=ए ऑ=आ";
const NO_DOTS = "ड़=ड ढ़=ढ ज़=ज फ़=फ क़=क ख़=ख ग़=ग य़=य स़=श ल़=ळ";
const LETTERS: Record<IndianLanguage, Record<string, string>> = {
  "hi-IN": swaps(`${NO_SHORT_E} ळ=ल ऴ=ल स़=श ल़=ल य़=य`),
  "mr-IN": swaps(`${NO_SHORT_E} ${NO_DOTS} ऴ=ळ`),
  "gu-IN": swaps(`${NO_SHORT_E} ${NO_DOTS} ऴ=ळ`),
  "bn-IN": swaps(`${NO_SHORT_E} ऍ=ए ऑ=अ ज़=ज फ़=फ क़=क ख़=ख ग़=ग स़=श ल़=ल ळ=ल ऴ=ल व=भ य=य़`),
  "od-IN": swaps(`${NO_SHORT_E} ${NO_ENGLISH_VOWELS} ज़=ज फ़=फ क़=क ख़=ख ग़=ग स़=श ल़=ळ ऴ=ळ य=य़`),
  "pa-IN": swaps(`${NO_SHORT_E} ${NO_ENGLISH_VOWELS} ड़=ड़ ढ़=ढ़ क़=क य़=य श=स़ ष=स़ ळ=ल़ ऴ=ल़`),
  "te-IN": swaps(`${NO_ENGLISH_VOWELS} ${NO_DOTS} ऴ=ळ`),
  "kn-IN": swaps(`${NO_ENGLISH_VOWELS} ${NO_DOTS} ऴ=ळ`),
  "ml-IN": swaps(`${NO_ENGLISH_VOWELS} ${NO_DOTS}`),
  "ta-IN": swaps(`${NO_ENGLISH_VOWELS} ${NO_DOTS} ख=क ग=क घ=क छ=च झ=ज ठ=ट ड=ट ढ=ट थ=त द=त ध=त फ=प ब=प भ=प श=ष`
    + " ड़=ट ढ़=ट फ़=प ख़=क ग़=क स़=ष"),
};
const SIGN_FOR = Object.fromEntries(Object.entries(VOWEL_SIGNS).map(([sign, vowel]) => [vowel, sign]));
const HARD = new Set("कखचछटठतथपफ");
const STOPS = new Set("कखगघचछजझटठडढतथदधपफबभ");
/** Malayalam's own signs for a consonant with no vowel. */
const CHILLU: Record<string, string> = { ण: "ൺ", न: "ൻ", र: "ർ", ल: "ൽ", ळ: "ൾ" };

/** How to read `text` in the letters of `home`, or "" when that would not help: the same script, or English. */
export function inHomeScript(text: string, language: LanguageCode, home: LanguageCode): string {
  if (language === "en-IN" || home === "en-IN" || SCRIPT_START[language] === SCRIPT_START[home]) return "";
  return text
    .normalize("NFC")
    .replace(/\p{Nd}/gu, digitToLatin)
    .replace(/\s*[।॥]/g, ".")
    .replace(INDIC_WORD, (word) => {
      const letters = saidLetters(SAID_AS[language]?.[word] ?? word, language);
      return write(asSaid(letters, language, home), home);
    })
    .trim();
}

const letter = (consonant: string, vowel: string): Letter => ({ consonant, vowel, nasal: "", breath: false });
/** The nasal letter made in the same place in the mouth as the next consonant. */
function nasalBefore(next: string): string {
  if ("कखगघ".includes(next)) return "ङ";
  if ("चछजझ".includes(next)) return "ञ";
  if ("टठडढ".includes(next)) return "ण";
  return "पफबभम".includes(next) ? "म" : "न";
}

/** The letters as they are really said, with everything special to the first language worked out. */
function asSaid(letters: Letter[], language: LanguageCode, home: IndianLanguage): Letter[] {
  const said: Letter[] = [];
  letters.forEach((original, index) => {
    let next: Letter | undefined = letters[index + 1];
    const before = letters[index - 1];
    // "सिंह" is said "singh".
    if (original.nasal === "ं" && next?.consonant === "ह" && SAYS_NG.has(language)) letters[index + 1] = next = { ...next, consonant: "घ" };
    let { consonant, vowel } = original;
    const joinedTo = vowel === SILENT ? next?.consonant : undefined;
    const joinedFrom = before?.vowel === SILENT ? before.consonant : undefined;

    if (consonant === "ज" && joinedTo === "ञ") consonant = (GYA[language] ?? ["ग", "न"])[0];
    else if (consonant === "ञ" && joinedFrom === "ज") consonant = (GYA[language] ?? ["ग", "न"])[1];
    if (language === "ta-IN" || language === "ml-IN") {
      const isTamil = language === "ta-IN";
      if (consonant === "ऱ" || consonant in TAMIL_SOUNDS) {
        const sound = isTamil && joinedTo === consonant && consonant !== "ऱ"
          ? TAMIL_SOUNDS[consonant][3]
          : spellSouthern(original, index, isTamil, joinedTo, joinedFrom);
        if (sound === "dr") {
          said.at(-1)!.consonant = "ण"; // "மூன்று" is "moondru".
          said.push(letter("ड", SILENT));
        }
        consonant = sound === null ? consonant : SOUTHERN_SOUNDS[sound === "dr" ? "r" : sound];
      }
      if (consonant === "ङ" && joinedFrom === "ङ") consonant = "ग"; // "മാങ്ങ" is "maanga".
      // "ഒന്ന്" ends on a light "u".
      if (!isTamil && vowel === SILENT && !next) vowel = "उ";
    }
    if (language === "bn-IN" || language === "od-IN") {
      if (consonant === "य" && !joinedFrom) consonant = "ज";
      if (consonant === `य${NUKTA}`) consonant = "य";
    }
    if (language === "bn-IN") {
      if (consonant === "स" && (!joinedTo || joinedTo === "स")) consonant = "श";
      if (vowel === INHERENT) vowel = "ओ";
    }
    // A final "a" that is said would be left out by a reader who is used to leaving it out.
    if (vowel === INHERENT && !next && !original.nasal && SOUTHERN.has(language) && DROPS_FINAL_A.has(home)) vowel = "आ";
    if (consonant === "ऩ") consonant = "न";

    if (vowel === "ऋ") {
      if (consonant) said.push(letter(consonant, SILENT));
      consonant = "र";
      vowel = language === "hi-IN" || language === "pa-IN" || language === "bn-IN" ? "इ" : "उ";
    }
    const now = letter(consonant, vowel);
    said.push(now);
    if (original.nasal) {
      const beforeStop = next?.consonant && STOPS.has(next.consonant[0]);
      if (next && "नणम".includes(next.consonant || "-")) said.push(letter(next.consonant, SILENT)); // "ਤਿੰਨ"
      else if (SOUTHERN.has(language) && !beforeStop) said.push(letter("म", next ? SILENT : DROPPED));
      else if (SAYS_NG.has(language) && original.nasal === "ं" && !beforeStop && next?.consonant !== "ह" && language !== "hi-IN") {
        next = letter("ग", next ? SILENT : DROPPED); // "রং" is "rong".
        if (HAS_NASAL_MARK.has(home)) now.nasal = "ं";
        else said.push(letter("ङ", SILENT));
        said.push(next);
      } else if (next ? HAS_NASAL_MARK.has(home) : !SOUTHERN.has(home)) now.nasal = "ं";
      else said.push(letter(next?.consonant ? nasalBefore(next.consonant[0]) : "न", next ? SILENT : DROPPED));
    }
  });
  return said;
}

/** Puts the letters together in the home script. */
function write(letters: Letter[], home: IndianLanguage): string {
  const shift = (text: string) => Array.from(text, (char) => String.fromCodePoint(char.codePointAt(0)! - 0x0900 + SCRIPT_START[home])).join("");
  let written = "";
  letters.forEach(({ consonant, vowel, nasal }, index) => {
    const next = letters[index + 1];
    const before = letters[index - 1];
    const afterVowel = before && before.vowel !== SILENT && before.vowel !== DROPPED;
    const joined = vowel === SILENT && next?.consonant;
    let own = LETTERS[home][consonant] ?? consonant;
    const sound = LETTERS[home][vowel] ?? vowel;

    // "ங்க" is "ंग" in the scripts that have the mark, which is far easier to read than "ङ्ग".
    const matchesNext = joined && STOPS.has(next.consonant[0]) && nasalBefore(next.consonant[0]) === own;
    if (matchesNext && afterVowel && (HAS_NASAL_MARK.has(home) || (home === "ml-IN" && own === "ङ"))) {
      written += shift(home === "pa-IN" ? punjabiNasal(before.vowel) : "ं");
      return;
    }
    if (own === "म" && !next && (vowel === SILENT || vowel === DROPPED) && home !== "ta-IN" && SOUTHERN.has(home)) {
      written += shift("ं"); // "ఆం", not "ఆమ్"
      return;
    }
    if (home === "pa-IN" && joined && afterVowel && next.consonant[0] === consonant[0]) {
      written += "नमणञ".includes(consonant) ? shift(punjabiNasal(before.vowel)) : "ੱ";
      return;
    }
    if (home === "bn-IN" && consonant === "य" && before?.vowel === SILENT) own = "य";
    if (home === "ta-IN") {
      if (own === "न" && index > 0 && LETTERS[home][next?.consonant ?? ""] !== "त" && next?.consonant !== "त") own = "ऩ";
      // One hard letter between vowels would be read soft: "रोटी" is "ரோட்டி", not "ரோடி".
      if (afterVowel && !before.nasal && HARD.has(consonant[0]) && vowel !== SILENT && vowel !== DROPPED) written += shift(own + SILENT);
    }

    if (!own) written += shift(sound);
    else if (vowel === SILENT || vowel === DROPPED) {
      if (home === "ml-IN" && CHILLU[own] && next?.consonant !== consonant && !(vowel === SILENT && next && own === "न")) written += CHILLU[own];
      else written += shift(own) + (needsVirama(vowel, own, next, home) ? shift(SILENT) : "");
    } else written += shift(own + (sound === INHERENT ? "" : SIGN_FOR[sound]));
    if (nasal) written += shift(home === "pa-IN" ? punjabiNasal(vowel) : home === "bn-IN" || home === "od-IN" ? "ँ" : "ं");
  });
  // Odia writes "v" with a letter of its own, outside the shared layout.
  return written.replaceAll("ଵ", "ୱ").normalize("NFC");
}

/** Punjabi has two nasal marks; which one depends on the vowel under it. The first lands on "ੰ". */
const punjabiNasal = (vowel: string) => ("अइउऊ".includes(vowel) ? "॰" : "ं");

/** Whether a consonant with no vowel has to say so. */
function needsVirama(vowel: string, own: string, next: Letter | undefined, home: IndianLanguage): boolean {
  if (!DROPS_FINAL_A.has(home)) return true;
  // Punjabi only joins "r", "h" and "v" to the letter before.
  if (home === "pa-IN") return vowel === SILENT && next !== undefined && "रहव".includes(next.consonant || "-");
  return vowel === SILENT && next !== undefined;
}
