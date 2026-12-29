/** The local calendar day, e.g. "2026-12-25", so a new day starts at the child's own midnight. */
export function dayKey(date: Date): string {
  const two = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;
}

const dayBefore = (date: Date) => dayKey(new Date(date.getFullYear(), date.getMonth(), date.getDate() - 1));

/** The streak to show: it is over once a whole day has gone by without playing. */
export function currentStreak({ streak, lastPlayedDay }: { streak: number; lastPlayedDay: string }, now = new Date()): number {
  return [dayKey(now), dayBefore(now)].includes(lastPlayedDay) ? streak : 0;
}

/** Playing on consecutive days grows the streak; missing a day restarts it at 1. */
export function withStreak<T extends { streak: number; lastPlayedDay: string }>(progress: T, now = new Date()): T {
  const today = dayKey(now);
  if (progress.lastPlayedDay === today) return progress;
  return { ...progress, streak: progress.lastPlayedDay === dayBefore(now) ? progress.streak + 1 : 1, lastPlayedDay: today };
}
