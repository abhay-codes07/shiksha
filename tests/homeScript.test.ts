import assert from "node:assert/strict";
import { test } from "node:test";
import { LESSON_WORDS } from "../src/content/lessonWords.ts";
import { SPEAKING_PHRASES } from "../src/content/speakingLevels.ts";
import { scriptShare } from "../src/lib/checks.ts";
import { inHomeScript } from "../src/lib/homeScript.ts";
import type { LanguageCode } from "../src/lib/languages.ts";

function check(from: LanguageCode, home: LanguageCode, readings: Record<string, string>) {
  for (const [text, reading] of Object.entries(readings)) assert.equal(inHomeScript(text, from, home), reading, `${from} ${text}`);
}

test("Hindi for a Tamil child: unsaid vowels are marked, and hard sounds stay hard", () => {
  check("hi-IN", "ta-IN", { कुत्ता: "குத்தா", नमस्ते: "நமஸ்தே", रोटी: "ரோட்டீ", फूल: "பூல்", पाँच: "பாஞ்ச்", माँ: "மா" });
});

test("Tamil for a Hindi child: soft letters are written as they sound", () => {
  check("ta-IN", "hi-IN", { வணக்கம்: "वणक्कम", சிங்கம்: "सिंगम", மூன்று: "मूंड्रु", ஐந்து: "ऐंदु", நாய்: "नाय" });
});

test("each language keeps its own ways of speaking and writing", () => {
  check("bn-IN", "hi-IN", { জল: "जोल", সিংহ: "शिंघो", "লাল রং": "लाल रोंग" });
  check("ml-IN", "hi-IN", { ഒന്ന്: "ओन्नु", മാങ്ങ: "मांगा" });
  check("hi-IN", "pa-IN", { कुत्ता: "ਕੁੱਤਾ", "लाल रंग": "ਲਾਲ ਰੰਗ" });
  check("hi-IN", "ml-IN", { तीन: "തീൻ", आम: "ആം" });
  check("hi-IN", "te-IN", { "मैं पानी में हूँ।": "మైన్ పానీ మేన్ హూన్." });
});

test("there is no such reading in English or between languages that share a script", () => {
  assert.equal(inHomeScript("कुत्ता", "hi-IN", "en-IN"), "");
  assert.equal(inHomeScript("कुत्ता", "hi-IN", "mr-IN"), "");
  assert.equal(inHomeScript("Dog", "en-IN", "hi-IN"), "");
});

test("every lesson word and phrase can be written in every home script, with nothing left over", () => {
  const codes = Object.keys(LESSON_WORDS) as (keyof typeof LESSON_WORDS)[];
  for (const from of codes) {
    for (const native of [...Object.values(LESSON_WORDS[from]), ...Object.values(SPEAKING_PHRASES[from])]) {
      for (const home of codes) {
        const reading = inHomeScript(native, from, home);
        if (!reading) continue;
        assert.equal(scriptShare(reading, home), 1, `${from} ${native} → ${home} ${reading}`);
        assert.match(reading, /^[\p{L}\p{M}\u200c\u200d ?]+$/u);
        assert.equal(reading.split(" ").length, native.split(" ").length);
      }
    }
  }
});
