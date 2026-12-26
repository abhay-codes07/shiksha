import assert from "node:assert/strict";
import { test } from "node:test";
import { buildQuizRounds } from "../src/lib/quiz.ts";

test("every round offers four different pictures, one of them right", () => {
  for (const { answer, options } of buildQuizRounds(8)) {
    assert.equal(new Set(options).size, 4);
    assert.ok(options.includes(answer));
  }
});

test("no word is asked twice, and the right place keeps moving", () => {
  const rounds = buildQuizRounds(8);
  assert.equal(new Set(rounds.map((round) => round.answer)).size, rounds.length);
  assert.ok(new Set(rounds.map((round) => round.options.indexOf(round.answer))).size > 1);
});
