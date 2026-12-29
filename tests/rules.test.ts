import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";
import { ALL_ART, artFile } from "../src/content/art.ts";
import { moveItem, wordsFromPages } from "../src/lib/bookPages.ts";
import { buildQuizRounds } from "../src/lib/quiz.ts";
import { wordAt, wordStarts } from "../src/lib/readAlong.ts";
import { currentStreak, dayKey, withStreak } from "../src/lib/streak.ts";
import { fitForSpeech, isPageIn, MAX_SPOKEN_LENGTH, pageLines, tidyTranslation } from "../src/lib/text.ts";
import { earnWordStars } from "../src/lib/wordStars.ts";

test("every picture in the lessons has a file", () => {
  const missing = ALL_ART.filter((emoji) => !existsSync(`public/art/${artFile(emoji)}`));
  assert.deepEqual(missing, []);
});

/** A Hindi page as Sarvam Vision returned it, with its blocks out of order. */
const PAGE = [
  { reading_order: 3, layout_tag: "paragraph", text: "एक पेड़ पर एक चिड़िया रहती थी। उसके घोंसले में तीन अंडे थे।" },
  { reading_order: 1, layout_tag: "header", text: "पाठ 3 Class 2 Hindi" },
  { reading_order: 2, layout_tag: "section-title", text: "चिड़िया और हाथी" },
  { reading_order: 5, layout_tag: "paragraph", text: 'चिड़िया ने कहा, "हाथी दादा, धीरे चलो!" हाथी मुस्कुराया और\nपानी लेने गया।' },
  { reading_order: 7, layout_tag: "paragraph", text: "घोंसला – nest\nनदी – river" },
  { reading_order: 8, layout_tag: "footer", text: "17" },
];

test("a page becomes sentences in reading order, without page furniture or English", () => {
  assert.deepEqual(pageLines(PAGE, "hi-IN"), [
    "चिड़िया और हाथी",
    "एक पेड़ पर एक चिड़िया रहती थी।",
    "उसके घोंसले में तीन अंडे थे।",
    'चिड़िया ने कहा, "हाथी दादा, धीरे चलो!"',
    "हाथी मुस्कुराया और पानी लेने गया।",
  ]);
});

test("a page in another language is noticed", () => {
  assert.ok(isPageIn(PAGE, "hi-IN"));
  assert.ok(!isPageIn(PAGE, "kn-IN"));
  assert.ok(!isPageIn([], "hi-IN"));
});

test("every round offers four different pictures, one of them right", () => {
  for (let game = 0; game < 50; game++) {
    for (const { answer, options } of buildQuizRounds(8)) {
      assert.equal(new Set(options).size, 4);
      assert.ok(options.includes(answer));
      assert.ok(options.every((option) => option >= 0 && option < 8));
    }
  }
});

test("no word is asked twice, and over many games every word and every place comes up", () => {
  const games = Array.from({ length: 200 }, () => buildQuizRounds(8));
  for (const rounds of games) {
    assert.equal(rounds.length, 5);
    assert.equal(new Set(rounds.map((round) => round.answer)).size, 5);
  }
  const all = games.flat();
  assert.equal(new Set(all.map((round) => round.answer)).size, 8);
  assert.equal(new Set(all.map((round) => round.options.indexOf(round.answer))).size, 4);
});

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

// Node re-reads TZ when it is assigned, so these run as if in India on any machine.
process.env.TZ = "Asia/Kolkata";

test("early morning in India counts as the new day", () => {
  assert.equal(dayKey(new Date("2026-12-26T02:00:00+05:30")), "2026-12-26");
});

test("playing in the evening and early next morning grows the streak", () => {
  const evening = withStreak({ streak: 0, lastPlayedDay: "" }, new Date("2026-12-31T20:00:00+05:30"));
  const morning = withStreak(evening, new Date("2027-01-01T05:00:00+05:30"));
  assert.deepEqual(morning, { streak: 2, lastPlayedDay: "2027-01-01" });
});

test("the streak holds within a day and restarts after a missed day", () => {
  const progress = { streak: 4, lastPlayedDay: "2026-12-25" };
  assert.equal(withStreak(progress, new Date("2026-12-25T23:59:00+05:30")).streak, 4);
  assert.equal(withStreak(progress, new Date("2026-12-27T00:01:00+05:30")).streak, 1);
});

test("a streak shows until a whole day is missed", () => {
  const progress = { streak: 4, lastPlayedDay: "2026-12-25" };
  assert.equal(currentStreak(progress, new Date("2026-12-25T10:00:00+05:30")), 4);
  assert.equal(currentStreak(progress, new Date("2026-12-26T23:59:00+05:30")), 4);
  assert.equal(currentStreak(progress, new Date("2026-12-27T00:01:00+05:30")), 0);
});

test("a word gives three stars a day at most, however often it is said", () => {
  const today = new Date("2026-12-25T10:00:00+05:30");
  const start = { stars: 10, streak: 1, lastPlayedDay: "2026-12-25", wordStars: { day: "", best: {} } };
  const said = [1, 3, 3, 0].reduce((progress, stars) => earnWordStars(progress, "hi-IN:animals-0", stars, today), start);
  assert.equal(said.stars, 13);
  assert.equal(earnWordStars(said, "hi-IN:animals-1", 2, today).stars, 15);
  const tomorrow = earnWordStars(said, "hi-IN:animals-0", 3, new Date("2026-12-26T10:00:00+05:30"));
  assert.deepEqual([tomorrow.stars, tomorrow.streak], [16, 2]);
});

test("dots left by a skipped word become one full stop", () => {
  assert.equal(tidyTranslation("I love dogs .... Do you have a dog?"), "I love dogs. Do you have a dog?");
  assert.equal(tidyTranslation("I love dogs....."), "I love dogs.");
  assert.equal(tidyTranslation("I love dogs. ... Do you?"), "I love dogs. Do you?");
});

test("ordinary writing is left alone", () => {
  for (const text of ["Wait... what?", "Hello.", "मुझे कुत्ते पसंद हैं।"]) {
    assert.equal(tidyTranslation(text), text);
  }
});

test("a page moves one place, and never past either end", () => {
  assert.deepEqual(moveItem(["a", "b", "c"], 2, -1), ["a", "c", "b"]);
  assert.deepEqual(moveItem(["a", "b", "c"], 0, 1), ["b", "a", "c"]);
  assert.deepEqual(moveItem(["a", "b"], 0, -1), ["a", "b"]);
  assert.deepEqual(moveItem(["a", "b"], 1, 1), ["a", "b"]);
});

test("practice words come from every page, each word once", () => {
  const page = (...words: string[]) => ({ lines: [], words: words.map((native) => ({ native, roman: "", meaning: "" })) });
  const natives = (...pages: ReturnType<typeof page>[]) => wordsFromPages(pages).map((word) => word.native);
  assert.deepEqual(natives(page("a", "b"), page("c", "a")), ["a", "c", "b"]);
  assert.equal(natives(page(..."abcdef"), page(..."ghijkl"), page("m")).length, 10);
  assert.ok(natives(page(..."abcdef"), page(..."ghijkl"), page("m")).includes("m"));
  assert.deepEqual(natives(page(), page()), []);
});
