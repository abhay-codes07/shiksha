/** The local calendar day, e.g. "2026-12-25", so a new day starts at the child's own midnight. */
export function dayKey(date: Date): string {
  const two = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;
}

/** Playing on consecutive days grows the streak; missing a day restarts it at 1. */
export function withStreak<T extends { streak: number; lastPlayedDay: string }>(progress: T, now = new Date()): T {
  const today = dayKey(now);
  if (progress.lastPlayedDay === today) return progress;
  const yesterday = dayKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1));
  return { ...progress, streak: progress.lastPlayedDay === yesterday ? progress.streak + 1 : 1, lastPlayedDay: today };
}
