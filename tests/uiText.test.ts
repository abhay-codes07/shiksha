import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { UI_ENGLISH, UI_TEXT, uiText } from "../src/content/uiText.ts";
import type { LanguageCode } from "../src/lib/languages.ts";
import { scoreSpeech } from "../src/lib/scoring.ts";
import { scriptShare } from "../src/lib/checks.ts";

test("everything Mitthu says while teaching is written in every home language, in its own script", () => {
  assert.equal(new Set(UI_ENGLISH).size, UI_ENGLISH.length);
  for (const [language, texts] of Object.entries(UI_TEXT)) {
    assert.equal(texts.length, UI_ENGLISH.length, language);
    texts.forEach((text, index) => {
      assert.equal(scriptShare(text, language as LanguageCode), 1, `${language}: ${text}`);
      // Rows that slipped out of step would show here first.
      for (const mark of ["?", "!", "…"]) assert.equal(text.includes(mark), UI_ENGLISH[index].includes(mark), `${language}: ${UI_ENGLISH[index]} → ${text}`);
    });
  }
});

test("all praise is translated, and menus are not", () => {
  for (const heard of ["कुत्ता", "बिल्ली", ""]) {
    const { message } = scoreSpeech({ expected: "कुत्ता", language: "hi-IN" }, heard);
    assert.notEqual(uiText(message, "ta-IN"), message);
  }
  for (const menu of ["Home", "Next", "Learn words", "Animals"]) assert.equal(uiText(menu, "ta-IN"), menu);
});

test("no translation is left over from a text that is no longer on screen", () => {
  const code = ["app", "components", "content", "lib"]
    .flatMap((folder) => readdirSync(`src/${folder}`, { recursive: true }).map((file) => `src/${folder}/${file}`))
    .filter((file) => /\.tsx?$/.test(file) && !file.endsWith("uiText.ts"))
    .map((file) => readFileSync(file, "utf8"))
    .join("\n");
  assert.deepEqual(UI_ENGLISH.filter((text) => !code.includes(text)), []);
});

test("English homes, and texts that are not translated, stay in English", () => {
  assert.equal(uiText("Yes!", "en-IN"), "Yes!");
  assert.equal(uiText("Something new", "hi-IN"), "Something new");
});
