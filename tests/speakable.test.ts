import assert from "node:assert/strict";
import { test } from "node:test";
import { fitForSpeech, MAX_SPOKEN_LENGTH } from "../src/lib/speakable.ts";

test("fitForSpeech leaves short replies alone", () => {
  assert.equal(fitForSpeech("नमस्ते! आप कैसे हैं?"), "नमस्ते! आप कैसे हैं?");
});

test("fitForSpeech cuts a long reply after a whole sentence", () => {
  const sentence = "मुझे आम बहुत पसंद है।";
  const fitted = fitForSpeech(Array(40).fill(sentence).join(" "));
  assert.ok(fitted.length <= MAX_SPOKEN_LENGTH);
  assert.ok(fitted.endsWith(sentence));
});

test("fitForSpeech falls back to whole words, then to a plain cut", () => {
  assert.equal(fitForSpeech("one two three", 9), "one two");
  assert.equal(fitForSpeech("abcdefghij", 4), "abcd");
});
