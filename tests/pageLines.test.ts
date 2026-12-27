import assert from "node:assert/strict";
import { test } from "node:test";
import { isPageIn, pageLines } from "../src/lib/pageLines.ts";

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
