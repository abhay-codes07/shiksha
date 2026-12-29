import assert from "node:assert/strict";
import { test } from "node:test";
import { errorText, fetchStory } from "../src/lib/api.ts";
import { chatHistory, type ChatLine } from "../src/lib/chat.ts";

test("Mitthu's replies go back to the model with their English", () => {
  const lines: ChatLine[] = [
    { role: "user", content: "नमस्ते" },
    { role: "assistant", content: "तुम कैसे हो?", meaning: "நீ எப்படி இருக்கிறாய்?", written: "तुम कैसे हो? | How are you?" },
    { role: "user", content: "अच्छा" },
  ];
  assert.deepEqual(chatHistory(lines), [
    { role: "user", content: "नमस्ते" },
    { role: "assistant", content: "तुम कैसे हो? | How are you?" },
    { role: "user", content: "अच्छा" },
  ]);
});

test("a ready-made question shown in the home language goes to the model in English", () => {
  assert.deepEqual(chatHistory([{ role: "user", content: "எனக்கு ஒரு நகைச்சுவை சொல்", written: "Tell me a joke" }]), [
    { role: "user", content: "Tell me a joke" },
  ]);
});

test("replies saved without their English are left out, and only recent lines are sent", () => {
  assert.deepEqual(chatHistory([{ role: "assistant", content: "तुम कैसे हो?" }, { role: "user", content: "अच्छा" }]), [
    { role: "user", content: "अच्छा" },
  ]);
  const long = Array.from({ length: 20 }, (_, index) => ({ role: "user" as const, content: String(index) }));
  assert.deepEqual(chatHistory(long).map((line) => line.content), ["12", "13", "14", "15", "16", "17", "18", "19"]);
});

test("a child sees our own messages, never the browser's", async (t) => {
  const failure = () => fetchStory("jungle", "hi-IN", "ta-IN").then(() => "", (cause) => errorText(cause));
  t.mock.method(globalThis, "fetch", async () => { throw new TypeError("Failed to fetch"); });
  assert.match(await failure(), /internet/);
  t.mock.method(globalThis, "fetch", async () => Response.json({ error: "Mitthu is resting now." }, { status: 429 }));
  assert.equal(await failure(), "Mitthu is resting now.");
  assert.equal(errorText(new TypeError("x is undefined"), "Could not play the sound."), "Could not play the sound.");
});
