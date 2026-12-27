/**
 * Works out which word is being spoken. Bulbul returns no word timings, so each word gets a share
 * of the audio by how many beats it takes to say, with pauses after sentences and commas.
 */

/** A letter that starts a new beat: any letter not joined to the one before by a virama. */
const INDIC_BEAT = /(?<![\u094D\u09CD\u0A4D\u0ACD\u0B4D\u0BCD\u0C4D\u0CCD\u0D4D]\u200D?)\p{L}/gu;

export const splitWords = (text: string) => text.split(/\s+/).filter(Boolean);

/** Where each word starts, as a share (0 to 1) of the whole clip. */
export function wordStarts(text: string): number[] {
  const words = splitWords(text);
  let total = 0;
  const starts = words.map((word, index) => {
    const start = total;
    total += Math.max(1, word.match(/[a-z]/i.test(word) ? /[aeiouy]+/gi : INDIC_BEAT)?.length ?? 1);
    if (index < words.length - 1) total += /[.!?।॥…]["'”’]?$/.test(word) ? 2 : /[,;:–—]$/.test(word) ? 1 : 0;
    return start;
  });
  return starts.map((start) => start / total);
}

/** The index of the word being spoken when `share` (0 to 1) of the clip has played. */
export const wordAt = (starts: number[], share: number) => starts.findLastIndex((start) => start <= share);
