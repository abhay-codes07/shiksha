import assert from "node:assert/strict";
import { test } from "node:test";
import { wordAt, wordStarts } from "../src/lib/readAlong.ts";

test("a longer word holds the light for longer", () => {
  const [first, second, third] = wordStarts("मैं हिन्दुस्तान में");
  assert.equal(first, 0);
  assert.ok(third - second > second - first);
});

test("the next sentence waits for the pause", () => {
  const [, plain] = wordStarts("dog ran");
  const [, paused] = wordStarts("dog. ran");
  assert.ok(paused > plain);
});

test("the light starts on the first word and ends on the last", () => {
  const starts = wordStarts("ನನಗೆ ನಾಯಿ ಇಷ್ಟ.");
  assert.equal(wordAt(starts, 0), 0);
  assert.equal(wordAt(starts, 1), 2);
});

test("no word is lit before the length of the clip is known", () => {
  assert.equal(wordAt(wordStarts("one two"), Number.NaN), -1);
});
