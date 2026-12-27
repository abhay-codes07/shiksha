/** Indexes of the word that is spoken and of the pictures offered, which include it. */
export type QuizRound = { answer: number; options: number[] };

/** "Listen and pick the picture" rounds. Nothing is random, so a round never changes mid-game. */
export function buildQuizRounds(wordCount: number): QuizRound[] {
  return Array.from({ length: Math.min(5, wordCount) }, (_, round) => {
    const answer = (round * 3 + 1) % wordCount;
    const options = Array.from({ length: Math.min(4, wordCount) }, (_, step) => (answer + step * 3) % wordCount);
    // Rotate so the right answer sits in a different place each round.
    const shift = round % options.length;
    return { answer, options: [...options.slice(shift), ...options.slice(0, shift)] };
  });
}
