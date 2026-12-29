import assert from "node:assert/strict";
import { test } from "node:test";
import { chosenLanguages, toggleLanguage } from "../src/lib/learning.ts";

test("a profile from before there could be several languages keeps its one", () => {
  assert.deepEqual(chosenLanguages({ learnLanguages: [], learnLanguage: "ta-IN" }), ["ta-IN"]);
});

test("choosing another language keeps the first and starts on the new one", () => {
  assert.deepEqual(toggleLanguage({ learnLanguages: [], learnLanguage: "hi-IN" }, "ta-IN"), { learnLanguages: ["hi-IN", "ta-IN"], learnLanguage: "ta-IN" });
});

test("dropping a language moves on only if it was the current one, and the last one stays", () => {
  const both = { learnLanguages: ["hi-IN", "ta-IN"] as const, learnLanguage: "ta-IN" as const };
  const learning = { ...both, learnLanguages: [...both.learnLanguages] };
  assert.deepEqual(toggleLanguage(learning, "ta-IN"), { learnLanguages: ["hi-IN"], learnLanguage: "hi-IN" });
  assert.deepEqual(toggleLanguage(learning, "hi-IN"), { learnLanguages: ["ta-IN"], learnLanguage: "ta-IN" });
  assert.deepEqual(toggleLanguage({ learnLanguages: ["ta-IN"], learnLanguage: "ta-IN" }, "ta-IN"), { learnLanguages: ["ta-IN"], learnLanguage: "ta-IN" });
});
