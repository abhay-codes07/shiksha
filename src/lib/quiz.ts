/**
 * Builds "listen and pick the picture" rounds for a lesson.
 * The mix is deterministic (no randomness) so a round never changes mid-game.
 */
export type QuizRound = {
  /** Index of the word that is spoken aloud. */
  answer: number;
  /** Indexes of the pictures offered, including the answer. */
  options: number[];
};

const OPTIONS_PER_ROUND = 4;

export function buildQuizRounds(wordCount: number, roundCount = 5): QuizRound[] {
  return Array.from({ length: Math.min(roundCount, wordCount) }, (_, round) => {
    const answer = (round * 3 + 1) % wordCount;
    const options = [answer];
    for (let step = 1; options.length < Math.min(OPTIONS_PER_ROUND, wordCount); step++) {
      const candidate = (answer + step * 3) % wordCount;
      if (!options.includes(candidate)) options.push(candidate);
    }
    // Rotate so the right answer sits in a different place each round.
    const shift = round % options.length;
    return { answer, options: [...options.slice(shift), ...options.slice(0, shift)] };
  });
}
