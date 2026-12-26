/**
 * Works out which word is being spoken, so it can light up as Mitthu reads.
 * Bulbul returns no word timings, and asking Saaras for them would cost a second call per line.
 * Instead each word gets a share of the audio by how many beats it takes to say.
 */

/** A letter that starts a new beat: any letter not joined to the one before by a virama. */
const INDIC_BEAT = /(?<![\u094D\u09CD\u0A4D\u0ACD\u0B4D\u0BCD\u0C4D\u0CCD\u0D4D]\u200D?)\p{L}/gu;
const LATIN_BEAT = /[aeiouy]+/gi;
/** Speech pauses after a sentence and, more briefly, after a comma. */
const SENTENCE_PAUSE = 2;
const COMMA_PAUSE = 1;

export function splitWords(text: string): string[] {
  return text.split(/\s+/).filter(Boolean);
}

function beats(word: string): number {
  const isLatin = /[a-z]/i.test(word);
  return Math.max(1, word.match(isLatin ? LATIN_BEAT : INDIC_BEAT)?.length ?? 1);
}

function pauseAfter(word: string): number {
  if (/[.!?।॥…]["'”’]?$/.test(word)) return SENTENCE_PAUSE;
  return /[,;:–—]$/.test(word) ? COMMA_PAUSE : 0;
}

/** Where each word starts, as a share (0 to 1) of the whole clip. */
export function wordStarts(text: string): number[] {
  const words = splitWords(text);
  const starts: number[] = [];
  let total = 0;
  words.forEach((word, index) => {
    starts.push(total);
    total += beats(word) + (index < words.length - 1 ? pauseAfter(word) : 0);
  });
  return starts.map((start) => start / total);
}

/** The index of the word being spoken when `share` (0 to 1) of the clip has played. */
export function wordAt(starts: number[], share: number): number {
  return starts.findLastIndex((start) => start <= share);
}
