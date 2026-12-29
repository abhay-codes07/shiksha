import assert from "node:assert/strict";
import { test } from "node:test";
import { LESSON_WORDS } from "../src/content/lessonWords.ts";
import { soundsAlike } from "../src/lib/cognates.ts";

test("one word in two scripts is noticed", () => {
  for (const [native, meaning] of [["மீன்", "മീൻ"], ["হাতি", "हाथी"], ["ನಾಯಿ", "நாய்"], ["ब्रेड", "Bread"], ["മാങ്ങ", "Mango"]]) {
    assert.ok(soundsAlike(native, meaning), `${native} / ${meaning}`);
  }
});

test("different words, and words too short to tell, are not", () => {
  for (const [native, meaning] of [["कुत्ता", "நாய்"], ["ಆನೆ", "हाथी"], ["आम", "ആന"], ["पानी", "Water"], ["पानी", "పాలు"]]) {
    assert.ok(!soundsAlike(native, meaning), `${native} / ${meaning}`);
  }
});

test("neighbouring languages share many lesson words, distant ones few", () => {
  type Code = keyof typeof LESSON_WORDS;
  const shared = (a: Code, b: Code) =>
    Object.keys(LESSON_WORDS[a]).filter((word) => soundsAlike(LESSON_WORDS[a][word], LESSON_WORDS[b][word])).length;
  assert.ok(shared("hi-IN", "pa-IN") > 25);
  assert.ok(shared("ta-IN", "ml-IN") > 12);
  assert.ok(shared("hi-IN", "ta-IN") < 4);
});
