/**
 * Pronunciation scoring: compare what the child was asked to say with what
 * Sarvam's speech-to-text heard, and turn the closeness into 0–3 stars.
 */

/** Lower-case, strip punctuation and collapse spaces so only the spoken sounds are compared. */
export function normalizeSpeech(text: string): string {
  return text
    .normalize("NFC")
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}\s]/gu, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** Classic edit distance: how many single-character changes turn `a` into `b`. */
export function editDistance(a: string, b: string): number {
  const from = Array.from(a);
  const to = Array.from(b);
  let previous = to.map((_, index) => index + 1);
  previous.unshift(0);

  for (let row = 1; row <= from.length; row++) {
    const current = [row];
    for (let column = 1; column <= to.length; column++) {
      const substitution = previous[column - 1] + (from[row - 1] === to[column - 1] ? 0 : 1);
      current[column] = Math.min(substitution, previous[column] + 1, current[column - 1] + 1);
    }
    previous = current;
  }
  return previous[to.length];
}

/** 1 means identical, 0 means nothing in common. */
export function similarity(expected: string, heard: string): number {
  const a = normalizeSpeech(expected);
  const b = normalizeSpeech(heard);
  if (!a || !b) return 0;
  const longest = Math.max(Array.from(a).length, Array.from(b).length);
  return 1 - editDistance(a, b) / longest;
}

export type SpeechScore = {
  stars: 0 | 1 | 2 | 3;
  message: string;
};

/** Generous thresholds on purpose: young voices are hard for any recogniser. */
export function scoreSpeech(expected: string, heard: string): SpeechScore {
  const closeness = similarity(expected, heard);
  if (closeness >= 0.85) return { stars: 3, message: "Perfect! You sound amazing!" };
  if (closeness >= 0.6) return { stars: 2, message: "So close! Great job!" };
  if (closeness >= 0.3) return { stars: 1, message: "Good try! Listen and say it again." };
  return { stars: 0, message: "Let's listen once more and try again." };
}
