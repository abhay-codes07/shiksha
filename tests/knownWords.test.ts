import assert from "node:assert/strict";
import { test } from "node:test";
import { ALL_WORDS } from "../src/content/topics.ts";
import { knownWords, wordsForDay } from "../src/lib/knownWords.ts";

test("only words learnt in this language, with a picture, can be revised", () => {
  const learned = ["hi-IN:animals-3", "ta-IN:animals-0", "hi-IN:book-घोंसला", "hi-IN:medium-0", "hi-IN:animals-1"];
  assert.deepEqual(knownWords(learned, "hi-IN").map((word) => word.text), ["Elephant", "Big elephant", "Cat"]);
});

test("each day brings the next few words, and none twice in a day", () => {
  const words = ALL_WORDS.slice(0, 15);
  const days = ["2026-12-30", "2026-12-31", "2027-01-01"].map((day) => wordsForDay(words, day, 5));
  assert.ok(days.every((day) => new Set(day).size === 5));
  assert.equal(new Set(days.flat()).size, 15);
  assert.deepEqual(wordsForDay(words, "2026-12-30", 5), days[0]);
  assert.equal(wordsForDay(words.slice(0, 3), "2026-12-30", 5).length, 3);
});
