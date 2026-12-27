import assert from "node:assert/strict";
import { test } from "node:test";
import { LESSON_WORDS } from "../src/content/lessonWords.ts";
import type { LanguageCode } from "../src/lib/languages.ts";
import { romanize } from "../src/lib/romanize.ts";

function check(language: LanguageCode, readings: Record<string, string>) {
  for (const [text, reading] of Object.entries(readings)) {
    assert.equal(romanize(text, language), reading, `${language} ${text}`);
  }
}

test("the story lines that Sarvam's transliteration got wrong are now read as written", () => {
  check("kn-IN", {
    // It answered "It was eating the grass."
    "ಅದು ಗಿಡ ತಿನ್ನುತ್ತಿತ್ತು.": "adu gida tinnuttittu.",
    // It answered "Ek sundar kaadu ittu."
    "ಒಂದು ಸುಂದರ ಕಾಡು ಇತ್ತು.": "ondu sundara kaadu ittu.",
    "ಅಲ್ಲಿ ಆನೆ ಮತ್ತು ಕೋತಿ ಇದ್ದವು.": "alli aane mattu koti iddavu.",
    ಮಂಗ: "manga",
  });
  // It answered "Aapna kem hain?"
  check("od-IN", { "ଆପଣ କେମିତି ଅଛନ୍ତି?": "aapana kemiti achhanti?" });
});

test("northern languages leave out the vowels that are written but not said", () => {
  check("hi-IN", {
    नमस्ते: "namaste", कमल: "kamal", बकरी: "bakri", समझना: "samajhna", मित्र: "mitra", दोस्त: "dost",
    "मैं पानी में हूँ।": "main paani mein hoon.", लिए: "liye", ज्ञान: "gyaan", सिंह: "singh", पहाड़: "pahaad",
  });
  check("mr-IN", { अननस: "ananas", ज्ञान: "dnyaan", पिवळा: "pivla" });
  check("gu-IN", { "તમે કેમ છો?": "tame kem chho?" });
  check("pa-IN", { ਕੁੱਤਾ: "kutta", ਪਹਾੜ: "pahaad", ਮੀਂਹ: "meenh" });
});

test("Bengali says its unwritten vowel as o", () => {
  check("bn-IN", { নমস্কার: "nomoskar", ছিল: "chhilo", জল: "jol", বাংলা: "bangla", বড়: "boro" });
});

test("southern languages say every vowel, and Tamil letters soften inside a word", () => {
  check("te-IN", { నమస్కారం: "namaskaaram", ఏనుగు: "enugu" });
  check("ml-IN", { ഒന്ന്: "onnu", രണ്ട്: "randu", മീൻ: "meen", "മീന്\u200d": "meen", എന്റെ: "ente", മാങ്ങ: "maanga" });
  check("ta-IN", { மூன்று: "moondru", காற்று: "kaatru", அது: "adhu", சிங்கம்: "singam", பத்து: "patthu", அஞ்சு: "anju", வழியைக்: "vazhiyaik" });
});

test("numbers become ordinary digits, and English has no reading", () => {
  check("hi-IN", { "३ आम": "3 aam" });
  assert.equal(romanize("Hello", "en-IN"), "");
});

test("every lesson word has a reading made only of Latin letters", () => {
  for (const [language, words] of Object.entries(LESSON_WORDS)) {
    for (const native of Object.values(words)) {
      assert.match(romanize(native, language as LanguageCode), /^[a-z]+( [a-z]+)*\??$/, `${language} ${native}`);
    }
  }
});
