/**
 * Pronunciation scoring: compare what the child was asked to say with what Sarvam's
 * speech-to-text heard, and award 0–3 stars the way a patient teacher would.
 *
 * The comparison is by sound, not spelling (see scoring/sounds.ts), word by word:
 *   ⭐⭐⭐  every word was said
 *   ⭐⭐    a long word was one sound off, or one word of a longer phrase was left out
 *   ⭐     part of the phrase was right
 *   –      a different word, or nothing was heard
 */
import { numberValue, numberWords } from "./scoring/numbers.ts";
import {
  consonantSkeleton,
  isLatin,
  soundDistance,
  soundUnits,
  tokenize,
} from "./scoring/sounds.ts";

export type SpeechTarget = {
  /** The phrase the child should say, in its own script. */
  expected: string;
  /** The same phrase in Latin letters, for when the recogniser answers in Latin letters. */
  roman?: string;
  /** Language code such as "hi-IN"; needed to read digits back as number words. */
  language?: string;
  /** Other phrases from the same lesson. Hearing one of these is a clear wrong answer. */
  others?: string[];
};

export type SpeechScore = {
  stars: 0 | 1 | 2 | 3;
  message: string;
};

/** Differences this small are only spelling: a nasal mark, a vowel length, a final "h". */
const SAME_WORD = 0.5;
/** Latin-letter spellings of Indian words vary more, so they get a little more room. */
const SAME_WORD_ROMAN = 0.7;
/** One consonant off… */
const CLOSE_WORD = 1.1;
/** …only counts as "close" in a word long enough that it cannot be mistaken for another. */
const CLOSE_WORD_MIN_SOUNDS = 5;

/** Two consonants are the least that can identify a word across scripts. */
const MIN_SKELETON = 2;

/**
 * A longer phrase gives more evidence, so it may differ a little more and still be "the same":
 * one vowel in six sounds ("আছো" / "আছ"), one consonant in twelve (a joining letter in Tamil).
 */
const PHRASE_ALLOWANCES = [
  { minSounds: 0, distance: SAME_WORD },
  { minSounds: 6, distance: 0.7 },
  { minSounds: 12, distance: CLOSE_WORD },
];
/** Still recognisably an attempt at the word: under a third of its sounds are off. */
const ATTEMPT_SHARE = 0.3;
const ATTEMPT_MIN_SOUNDS = 6;

type Match = "same" | "close" | "different";

/** Every way a heard token could be read: itself, or number words if it is a digit. */
function readings(token: string, language?: string): string[][] {
  const value = numberValue(token);
  const words = value === null || !language ? [] : numberWords(value, language);
  return [token, ...words].map(soundUnits);
}

function compareSounds(expected: string[], heard: string[], sameLimit: number): Match {
  const distance = soundDistance(expected, heard);
  if (distance <= sameLimit) return "same";
  const longEnough = Math.max(expected.length, heard.length) >= CLOSE_WORD_MIN_SOUNDS;
  return longEnough && distance <= CLOSE_WORD ? "close" : "different";
}

function best(matches: Match[]): Match {
  if (matches.includes("same")) return "same";
  return matches.includes("close") ? "close" : "different";
}

/** Compare one expected word with one heard word, trying every reading of the heard word. */
function compareWord(
  expected: string,
  roman: string | undefined,
  heard: string,
  language?: string,
): Match {
  // The recogniser answered in a different script from the one the word is written in.
  if (isLatin(heard) !== isLatin(expected) && numberValue(heard) === null) {
    return sameAcrossScripts(expected, roman, heard) ? "same" : "different";
  }
  const expectedSounds = soundUnits(expected);
  return best(
    readings(heard, language).map((sounds) => compareSounds(expectedSounds, sounds, SAME_WORD)),
  );
}

function sameAcrossScripts(expected: string, roman: string | undefined, heard: string): boolean {
  if (roman && isLatin(heard)) {
    const distance = soundDistance(soundUnits(roman), soundUnits(heard));
    if (distance <= SAME_WORD_ROMAN) return true;
  }
  const skeleton = consonantSkeleton(expected);
  return skeleton.length >= MIN_SKELETON && skeleton === consonantSkeleton(heard);
}

type Alignment = { same: number; close: number };

/**
 * Line the expected words up with the heard words, in order, to match as many as possible.
 * Extra heard words ("um", "this is a…") are simply skipped.
 */
function align(expected: string[], roman: string[], heard: string[], language?: string): Alignment {
  const worth = (a: Alignment) => a.same + a.close * 0.5;
  // table[i][j] = best alignment of the first i expected words with the first j heard words.
  const table: Alignment[][] = Array.from({ length: expected.length + 1 }, () =>
    Array.from({ length: heard.length + 1 }, () => ({ same: 0, close: 0 })),
  );

  for (let i = 1; i <= expected.length; i++) {
    for (let j = 1; j <= heard.length; j++) {
      const match = compareWord(expected[i - 1], roman[i - 1], heard[j - 1], language);
      const paired = { ...table[i - 1][j - 1] };
      if (match === "same") paired.same++;
      if (match === "close") paired.close++;
      table[i][j] = [paired, table[i - 1][j], table[i][j - 1]].reduce((a, b) =>
        worth(b) > worth(a) ? b : a,
      );
    }
  }
  return table[expected.length][heard.length];
}

/** How far apart two whole phrases sound once spaces are ignored, and how long the phrase is. */
function comparePhrases(expected: string[], heard: string[]) {
  if (heard.some(isLatin) !== expected.some(isLatin)) return null;
  const join = (words: string[]) => words.flatMap(soundUnits);
  const sounds = join(expected);
  return { distance: soundDistance(sounds, join(heard)), length: sounds.length };
}

/** True when the phrases sound alike as a whole ("सुप्रभात" / "सु प्रभात"). */
function sameWhenJoined(expected: string[], heard: string[]): boolean {
  const phrase = comparePhrases(expected, heard);
  if (!phrase) return false;
  return PHRASE_ALLOWANCES.some(
    (allowance) => phrase.length >= allowance.minSounds && phrase.distance <= allowance.distance,
  );
}

/** True when the child clearly tried this word but got a syllable wrong or dropped one. */
function isAttempt(expected: string[], heard: string[]): boolean {
  const phrase = comparePhrases(expected, heard);
  if (!phrase || phrase.length < ATTEMPT_MIN_SOUNDS) return false;
  return phrase.distance / phrase.length <= ATTEMPT_SHARE;
}

function saidEverything(target: SpeechTarget, heard: string[]): boolean {
  const expected = tokenize(target.expected);
  const roman = tokenize(target.roman ?? "");
  const alignedRoman = roman.length === expected.length ? roman : [];
  return (
    sameWhenJoined(expected, heard) ||
    align(expected, alignedRoman, heard, target.language).same === expected.length
  );
}

const RESULT = {
  perfect: { stars: 3, message: "Perfect! You sound amazing!" },
  close: { stars: 2, message: "So close! Great job!" },
  partly: { stars: 1, message: "Good try! Listen and say it again." },
  miss: { stars: 0, message: "Let's listen once more and try again." },
  silent: { stars: 0, message: "I could not hear you. Try once more!" },
} as const satisfies Record<string, SpeechScore>;

export function scoreSpeech(target: SpeechTarget, heardText: string): SpeechScore {
  const expected = tokenize(target.expected);
  const heard = tokenize(heardText);
  if (heard.length === 0 || expected.length === 0) return RESULT.silent;

  if (saidEverything(target, heard)) return RESULT.perfect;

  const roman = tokenize(target.roman ?? "");
  const { same, close } = align(
    expected,
    roman.length === expected.length ? roman : [],
    heard,
    target.language,
  );
  const matched = same + close;

  // The child clearly said a different word from this lesson.
  const saidAnother = (target.others ?? []).some((other) =>
    saidEverything({ ...target, expected: other, roman: undefined }, heard),
  );
  if (saidAnother) return matched > 0 ? RESULT.partly : RESULT.miss;

  if (matched === 0) return isAttempt(expected, heard) ? RESULT.partly : RESULT.miss;
  if (matched === expected.length) return RESULT.close;

  // Some words are missing. Leaving one out of a long phrase is close;
  // swapping a word for another one ("yellow colour" for "blue colour") is not.
  const swappedAWord = heard.length > matched;
  const saidMost = matched / expected.length >= 2 / 3;
  return saidMost && !swappedAWord ? RESULT.close : RESULT.partly;
}
