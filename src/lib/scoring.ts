/**
 * Pronunciation scoring: compares, by sound and word by word, what the child was asked to say with what
 * speech-to-text heard. 3 stars: every word was said. 2: a long word was one sound off, or one word of a
 * longer phrase was left out. 1: part of it was right. 0: a different word, or nothing.
 */
import { numberValue, numberWords } from "./numbers.ts";
import { consonantSkeleton, isLatin, soundDistance, soundUnits, tokenize } from "./sounds.ts";

export type SpeechTarget = {
  expected: string;
  /** The phrase in Latin letters, for when the recogniser answers in Latin letters. */
  roman?: string;
  /** Needed to read digits back as number words. */
  language?: string;
  /** Other phrases from the same lesson. Hearing one of these is a clear wrong answer. */
  others?: string[];
};
export type SpeechScore = { stars: 0 | 1 | 2 | 3; message: string };

/** Differences this small are only spelling: a nasal mark, a vowel length, a final "h". */
const SAME_WORD = 0.5;
/** Latin-letter spellings of Indian words vary more, so they get a little more room. */
const SAME_WORD_ROMAN = 0.7;
/** One consonant off, which only counts as close in a word of at least five sounds. */
const CLOSE_WORD = 1.1;
/** A longer phrase gives more evidence, so it may differ a little more: [at least this many sounds, distance]. */
const PHRASE_ALLOWANCES = [[0, SAME_WORD], [6, 0.7], [12, CLOSE_WORD]];

/** How well a heard word matches an expected one: 1 the same, 0.5 close, 0 different. */
function compareWord(expected: string, roman: string | undefined, heard: string, language?: string): number {
  const number = numberValue(heard);
  // The recogniser answered in a different script from the one the word is written in.
  if (isLatin(heard) !== isLatin(expected) && number === null) {
    if (roman && isLatin(heard) && soundDistance(soundUnits(roman), soundUnits(heard)) <= SAME_WORD_ROMAN) return 1;
    const skeleton = consonantSkeleton(expected);
    return skeleton.length >= 2 && skeleton === consonantSkeleton(heard) ? 1 : 0;
  }
  const sounds = soundUnits(expected);
  const readings = [heard, ...(number === null || !language ? [] : numberWords(number, language))].map(soundUnits);
  return Math.max(...readings.map((reading) => {
    const distance = soundDistance(sounds, reading);
    if (distance <= SAME_WORD) return 1;
    return distance <= CLOSE_WORD && Math.max(sounds.length, reading.length) >= 5 ? 0.5 : 0;
  }));
}

/** Lines the words up in order to match as many as possible, skipping extra heard words ("um"). */
function align({ expected, roman = "", language }: SpeechTarget, heard: string[]) {
  const words = tokenize(expected);
  const romanWords = tokenize(roman);
  type Alignment = { same: number; matched: number; worth: number };
  // row[j] is the best alignment of the expected words so far with the first j heard words.
  let row: Alignment[] = Array(heard.length + 1).fill({ same: 0, matched: 0, worth: 0 });
  words.forEach((word, i) => {
    const next = [row[0]];
    heard.forEach((other, j) => {
      const match = compareWord(word, romanWords.length === words.length ? romanWords[i] : undefined, other, language);
      const { same, matched, worth } = row[j];
      const paired = { same: same + (match === 1 ? 1 : 0), matched: matched + (match > 0 ? 1 : 0), worth: worth + match };
      next.push([paired, row[j + 1], next[j]].reduce((a, b) => (b.worth > a.worth ? b : a)));
    });
    row = next;
  });
  return { ...row[heard.length], total: words.length };
}

/** How far apart two phrases sound once spaces are ignored ("सुप्रभात" / "सु प्रभात"), and how long they are. */
function comparePhrases(expected: string, heard: string[]) {
  const words = tokenize(expected);
  const sounds = words.flatMap(soundUnits);
  const sameScript = heard.some(isLatin) === words.some(isLatin);
  return { length: sounds.length, distance: sameScript ? soundDistance(sounds, heard.flatMap(soundUnits)) : Infinity };
}

function saidEverything(target: SpeechTarget, heard: string[]): boolean {
  const { length, distance } = comparePhrases(target.expected, heard);
  if (PHRASE_ALLOWANCES.some(([sounds, allowed]) => length >= sounds && distance <= allowed)) return true;
  const { same, total } = align(target, heard);
  return same === total;
}

const PERFECT: SpeechScore = { stars: 3, message: "Perfect! You sound amazing!" };
const CLOSE: SpeechScore = { stars: 2, message: "So close! Great job!" };
const PARTLY: SpeechScore = { stars: 1, message: "Good try! Listen and say it again." };
const MISS: SpeechScore = { stars: 0, message: "Let's listen once more and try again." };
const SILENT: SpeechScore = { stars: 0, message: "I could not hear you. Try once more!" };

export function scoreSpeech(target: SpeechTarget, heardText: string): SpeechScore {
  const heard = tokenize(heardText);
  const { matched, total } = align(target, heard);
  if (heard.length === 0 || total === 0) return SILENT;
  if (saidEverything(target, heard)) return PERFECT;

  // The child clearly said a different word from this lesson.
  if (target.others?.some((other) => saidEverything({ ...target, expected: other, roman: undefined }, heard))) {
    return matched > 0 ? PARTLY : MISS;
  }
  if (matched === 0) {
    // Still an attempt at the word if under a third of its sounds are off.
    const { length, distance } = comparePhrases(target.expected, heard);
    return length >= 6 && distance / length <= 0.3 ? PARTLY : MISS;
  }
  if (matched === total) return CLOSE;
  // Leaving a word out of a long phrase is close; swapping one ("yellow colour" for "blue colour") is not.
  return matched / total >= 2 / 3 && heard.length <= matched ? CLOSE : PARTLY;
}
