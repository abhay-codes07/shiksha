import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { buildQuizRounds } from "../src/lib/quiz.ts";
import { scoreSpeech } from "../src/lib/scoring.ts";
import { numberValue } from "../src/lib/scoring/numbers.ts";
import { soundDistance, soundUnits } from "../src/lib/scoring/sounds.ts";

const hindi = (expected: string, heard: string, extra = {}) =>
  scoreSpeech({ expected, language: "hi-IN", ...extra }, heard).stars;

test("the same word earns three stars whatever the punctuation or spelling variant", () => {
  assert.equal(hindi("कुत्ता", "कुत्ता।"), 3);
  assert.equal(hindi("हिन्दी", "हिंदी"), 3);
  assert.equal(hindi("आप कैसे हैं?", "आप कैसे है"), 3);
  assert.equal(hindi("सुप्रभात", "सु प्रभात"), 3);
});

test("a number heard as a digit counts as the number word", () => {
  assert.equal(hindi("एक", "1"), 3);
  assert.equal(hindi("तीन", "३"), 3);
  assert.equal(scoreSpeech({ expected: "மூன்று", language: "ta-IN" }, "3").stars, 3);
  assert.equal(hindi("दो", "3"), 0);
});

test("the right word inside a longer sentence still counts", () => {
  assert.equal(hindi("कुत्ता", "यह कुत्ता है"), 3);
});

test("a different word does not earn stars, even a near-rhyme", () => {
  assert.equal(hindi("फूल", "फल"), 0);
  assert.equal(hindi("काला", "खाला"), 0);
  assert.equal(scoreSpeech({ expected: "అమ్మ", language: "te-IN" }, "అమ్మమ్మ").stars, 0);
});

test("swapping one word of a phrase is at most one star", () => {
  assert.equal(hindi("नीला रंग", "पीला रंग"), 1);
});

test("leaving a word out of a long phrase is close", () => {
  assert.equal(hindi("आप कैसे हैं", "आप कैसे"), 2);
});

test("one slip in a long word is close, not perfect", () => {
  assert.equal(hindi("खरगोश", "खगोश"), 2);
});

test("saying another word from the same lesson is a miss", () => {
  assert.equal(hindi("बिल्ली", "कुत्ता", { others: ["कुत्ता", "गाय"] }), 0);
});

test("a Latin-letter transcript is matched against the reading", () => {
  assert.equal(hindi("कुत्ता", "kutta", { roman: "kutta" }), 3);
  assert.equal(hindi("कुत्ता", "dog", { roman: "kutta" }), 0);
  assert.equal(scoreSpeech({ expected: "Mango", language: "en-IN" }, "मैंगो").stars, 3);
});

test("silence earns nothing", () => {
  assert.equal(hindi("धन्यवाद", ""), 0);
  assert.equal(hindi("धन्यवाद", "..."), 0);
});

test("every script folds onto the same sounds", () => {
  assert.deepEqual(soundUnits("कमल"), soundUnits("কমল"));
  assert.deepEqual(soundUnits("कमल"), soundUnits("ಕಮಲ"));
  assert.equal(soundDistance(soundUnits("पाँच"), soundUnits("पांच")), 0);
});

test("digits are read in any script", () => {
  assert.equal(numberValue("10"), 10);
  assert.equal(numberValue("௩"), 3);
  assert.equal(numberValue("तीन"), null);
});

/** The labelled sets must stay inside the targets: under 10% disagreement, under 5% severe. */
const ACCEPTABLE: Record<string, number[]> = { correct: [3], wrong: [0, 1], partial: [1, 2], silence: [0] };
for (const name of ["scoring-dev", "scoring-holdout"]) {
  test(`agrees with the teacher labels in ${name}`, () => {
    const cases = JSON.parse(readFileSync(`tests/fixtures/${name}.json`, "utf8"));
    let disagree = 0;
    let severe = 0;
    for (const item of cases) {
      const { stars } = scoreSpeech(
        { expected: item.expected, roman: item.roman, language: item.language },
        item.heard,
      );
      if (!ACCEPTABLE[item.label].includes(stars)) disagree++;
      if ((item.label === "correct" && stars <= 1) || (item.label === "wrong" && stars >= 2)) severe++;
    }
    assert.ok(disagree / cases.length < 0.1, `disagreement ${disagree}/${cases.length}`);
    assert.ok(severe / cases.length < 0.05, `severe ${severe}/${cases.length}`);
  });
}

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

test("spellings the live recogniser really produced still count", () => {
  assert.equal(scoreSpeech({ expected: "മാങ്ങ", language: "ml-IN" }, "മാംഗ.").stars, 3);
  assert.equal(scoreSpeech({ expected: "ধন্যবাদ।", language: "bn-IN" }, "ধন্যবাদ").stars, 3);
});
