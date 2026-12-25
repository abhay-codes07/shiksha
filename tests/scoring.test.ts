import assert from "node:assert/strict";
import { test } from "node:test";
import { buildQuizRounds } from "../src/lib/quiz.ts";
import { editDistance, normalizeSpeech, scoreSpeech, similarity } from "../src/lib/scoring.ts";

test("normalizeSpeech ignores case, punctuation and extra spaces", () => {
  assert.equal(normalizeSpeech("  Namaste,  Duniya! "), "namaste duniya");
  assert.equal(normalizeSpeech("नमस्ते।"), "नमस्ते");
});

test("editDistance counts single-character changes", () => {
  assert.equal(editDistance("kitten", "sitting"), 3);
  assert.equal(editDistance("", "abc"), 3);
  assert.equal(editDistance("same", "same"), 0);
});

test("similarity is 1 for a match and 0 when nothing was heard", () => {
  assert.equal(similarity("नमस्ते", "नमस्ते।"), 1);
  assert.equal(similarity("नमस्ते", ""), 0);
});

test("scoreSpeech gives three stars for a match and none for a miss", () => {
  assert.equal(scoreSpeech("धन्यवाद", "धन्यवाद").stars, 3);
  assert.equal(scoreSpeech("धन्यवाद", "xyz").stars, 0);
});

test("scoreSpeech is forgiving of a small slip", () => {
  assert.ok(scoreSpeech("आप कैसे हैं", "आप कैसे है").stars >= 2);
});

test("every quiz round offers four different pictures including the answer", () => {
  for (const round of buildQuizRounds(8)) {
    assert.equal(round.options.length, 4);
    assert.equal(new Set(round.options).size, 4);
    assert.ok(round.options.includes(round.answer));
  }
});

test("quiz rounds ask about different words", () => {
  const answers = buildQuizRounds(8).map((round) => round.answer);
  assert.equal(new Set(answers).size, answers.length);
});
