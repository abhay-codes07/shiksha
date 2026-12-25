/** Day streaks, counted in the child's own time zone so a new day starts at their midnight. */
export type Streak = {
  streak: number;
  lastPlayedDay: string;
};

/** The local calendar day, e.g. "2026-12-25". */
export function dayKey(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

/** Playing on consecutive days grows the streak; missing a day restarts it at 1. */
export function withStreak<T extends Streak>(progress: T, now = new Date()): T {
  const today = dayKey(now);
  if (progress.lastPlayedDay === today) return progress;
  const yesterday = dayKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1));
  const streak = progress.lastPlayedDay === yesterday ? progress.streak + 1 : 1;
  return { ...progress, streak, lastPlayedDay: today };
}
