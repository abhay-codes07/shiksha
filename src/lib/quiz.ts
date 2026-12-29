/** Indexes of the word that is spoken and of the pictures offered, which include it. */
export type QuizRound = { answer: number; options: number[] };

/** The same items in a random order. */
function shuffled(items: number[], random: () => number): number[] {
  const mixed = [...items];
  for (let last = mixed.length - 1; last > 0; last--) {
    const other = Math.floor(random() * (last + 1));
    [mixed[last], mixed[other]] = [mixed[other], mixed[last]];
  }
  return mixed;
}

/** "Listen and pick the picture" rounds, different every time. Save them, so a round never changes mid-game. */
export function buildQuizRounds(wordCount: number, random = Math.random): QuizRound[] {
  const words = Array.from({ length: wordCount }, (_, index) => index);
  return shuffled(words, random).slice(0, 5).map((answer) => {
    const wrong = shuffled(words.filter((word) => word !== answer), random).slice(0, 3);
    return { answer, options: shuffled([answer, ...wrong], random) };
  });
}
