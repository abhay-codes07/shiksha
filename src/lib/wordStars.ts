import { dayKey, withStreak } from "./streak.ts";

/** The most stars each word has earned on `day`. */
export type WordStars = { day: string; best: Record<string, number> };
type Progress = { stars: number; streak: number; lastPlayedDay: string; wordStars: WordStars };

/**
 * Adds the stars for saying a word. In one day a word gives three at most, so saying it again only adds what
 * it improved by. It can earn them again the next day, because coming back to a word is worth rewarding.
 */
export function earnWordStars<T extends Progress>(progress: T, wordKey: string, stars: number, now = new Date()): T {
  const day = dayKey(now);
  const best = progress.wordStars.day === day ? progress.wordStars.best : {};
  const before = best[wordKey] ?? 0;
  return {
    ...withStreak(progress, now),
    stars: progress.stars + Math.max(0, stars - before),
    wordStars: { day, best: { ...best, [wordKey]: Math.max(before, stars) } },
  };
}
