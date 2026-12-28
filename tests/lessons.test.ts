import assert from "node:assert/strict";
import { test } from "node:test";
import { LESSON_WORDS } from "../src/content/lessonWords.ts";
import { SPEAKING_LEVELS, SPEAKING_PHRASES } from "../src/content/speakingLevels.ts";
import { ALL_WORDS, TOPICS } from "../src/content/topics.ts";
import { scriptShare } from "../src/lib/checks.ts";
import type { LanguageCode } from "../src/lib/languages.ts";
import { findLessonWord, teachWord } from "../src/lib/lessons.ts";
import { scoreSpeech } from "../src/lib/scoring.ts";

const languages = Object.keys(LESSON_WORDS) as Exclude<LanguageCode, "en-IN">[];

test("every lesson word is written in every language, in its own script", () => {
  assert.equal(languages.length, 10);
  for (const language of languages) {
    assert.deepEqual(Object.keys(LESSON_WORDS[language]).sort(), ALL_WORDS.map((word) => word.text).sort());
    for (const [english, native] of Object.entries(LESSON_WORDS[language])) {
      assert.equal(scriptShare(native, language), 1, `${language} ${english}: ${native}`);
      assert.equal(native, native.normalize("NFC").trim(), `${language} ${english}`);
    }
  }
});

test("no two words of a lesson are the same, or its quiz would have two right answers", () => {
  for (const language of languages) {
    for (const topic of TOPICS) {
      const natives = topic.words.map((word) => LESSON_WORDS[language][word.text]);
      assert.equal(new Set(natives).size, natives.length, `${language} ${topic.id}`);
    }
  }
});

test("a card shows the word, its reading and its meaning in the home language", () => {
  assert.deepEqual(teachWord("Watermelon", "hi-IN", "bn-IN"), { native: "तरबूज", roman: "tarbooj", meaning: "তরমুজ" });
  assert.deepEqual(teachWord("Dog", "en-IN", "ta-IN"), { native: "Dog", roman: "", meaning: "நாய்" });
  assert.equal(findLessonWord("ಆನೆ", "kn-IN", "en-IN")?.meaning, "Elephant");
  assert.equal(findLessonWord("ಮನೆ", "kn-IN", "en-IN"), null);
});

test("every speaking phrase is written in every language, in its own script, and has a reading", () => {
  const phrases = SPEAKING_LEVELS.slice(1).flatMap((level) => level.words.map((word) => word.text));
  for (const language of languages) {
    assert.deepEqual(Object.keys(SPEAKING_PHRASES[language]), phrases);
    for (const english of phrases) {
      const { native, roman } = teachWord(english, language, "en-IN");
      assert.equal(scriptShare(native, language), 1, `${language} ${english}: ${native}`);
      assert.equal(native, native.normalize("NFC").trim(), `${language} ${english}`);
      assert.match(roman, /^[a-z ]+$/, `${language} ${english}: ${roman}`);
    }
  }
});

test("each speaking phrase earns three stars, and another from its level at most one", () => {
  for (const language of languages) {
    for (const { words } of SPEAKING_LEVELS.slice(1)) {
      const natives = words.map((word) => SPEAKING_PHRASES[language][word.text]);
      for (const expected of natives) {
        for (const heard of natives) {
          const others = natives.filter((native) => native !== expected);
          const { stars } = scoreSpeech({ expected, language, others }, heard);
          assert.ok(heard === expected ? stars === 3 : stars <= 1, `${language} ${expected} / ${heard}: ${stars}`);
        }
      }
    }
  }
});
