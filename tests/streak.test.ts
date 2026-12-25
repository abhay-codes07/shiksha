import assert from "node:assert/strict";
import { test } from "node:test";
import { dayKey, withStreak } from "../src/lib/streak.ts";

// Node re-reads TZ when it is assigned, so these run as if in India on any machine.
process.env.TZ = "Asia/Kolkata";

test("early morning in India counts as the new day", () => {
  assert.equal(dayKey(new Date("2026-12-26T02:00:00+05:30")), "2026-12-26");
});

test("playing in the evening and early next morning grows the streak", () => {
  const evening = withStreak({ streak: 0, lastPlayedDay: "" }, new Date("2026-12-31T20:00:00+05:30"));
  const morning = withStreak(evening, new Date("2027-01-01T05:00:00+05:30"));
  assert.deepEqual(morning, { streak: 2, lastPlayedDay: "2027-01-01" });
});

test("the streak holds within a day and restarts after a missed day", () => {
  const progress = { streak: 4, lastPlayedDay: "2026-12-25" };
  assert.equal(withStreak(progress, new Date("2026-12-25T23:59:00+05:30")).streak, 4);
  assert.equal(withStreak(progress, new Date("2026-12-27T00:01:00+05:30")).streak, 1);
});
