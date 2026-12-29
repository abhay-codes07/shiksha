/**
 * Live check against the real Sarvam API, through the app's own routes.
 * Start the app first (npm run build && npm run start -- -p 3210), then:
 *
 *   node scripts/live-check.ts http://localhost:3210              every language
 *   node scripts/live-check.ts http://localhost:3210 hi-IN,ta-IN  some of them
 *
 * For every language it has Bulbul speak a few lesson words, sends that audio to Saaras, and
 * scores the transcript: a correct answer should earn three stars, and the audio of a different
 * word should not. It then asks for one story and a short chat. It takes about a minute.
 */
import type { LanguageCode } from "../src/lib/languages.ts";
import { teachWord } from "../src/lib/lessons.ts";
import { scoreSpeech } from "../src/lib/scoring.ts";

const base = process.argv[2] ?? "http://localhost:3210";
const only = process.argv[3]?.split(",") as LanguageCode[] | undefined;
const LANGUAGES: LanguageCode[] = ["hi-IN", "bn-IN", "ta-IN", "te-IN", "kn-IN", "ml-IN", "mr-IN", "gu-IN", "pa-IN", "od-IN", "en-IN"];
const WORDS = ["Dog", "Mango", "One", "Five", "Thank you", "Red colour", "Mother", "Water"];

type Word = { native: string; roman: string; meaning: string };
const failures: string[] = [];
let calls = 0;

async function post<T>(path: string, body: unknown): Promise<T> {
  calls++;
  const response = await fetch(base + path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!response.ok) throw new Error(`${path} ${response.status} ${await response.text()}`);
  return response.json() as Promise<T>;
}

async function speak(text: string, language: string): Promise<Blob> {
  calls++;
  const response = await fetch(`${base}/api/speak?${new URLSearchParams({ text, language })}`);
  if (!response.ok) throw new Error(`/api/speak ${response.status} ${await response.text()}`);
  return response.blob();
}

async function listen(audio: Blob, language: string): Promise<string> {
  calls++;
  const form = new FormData();
  form.append("audio", new File([audio], "speech.mp3", { type: "audio/mpeg" }));
  form.append("language", language);
  const response = await fetch(`${base}/api/listen`, { method: "POST", body: form });
  if (!response.ok) throw new Error(`/api/listen ${response.status} ${await response.text()}`);
  return ((await response.json()) as { transcript: string }).transcript;
}

async function checkLanguage(language: LanguageCode) {
  const home = language === "en-IN" ? "hi-IN" : "en-IN";
  const words = WORDS.map((word) => teachWord(word, language, home));
  const natives = words.map((word) => word.native);
  let right = 0;
  let rejected = 0;

  for (const [index, word] of words.entries()) {
    const heard = await listen(await speak(word.native, language), language);
    const target = (expected: Word) => ({
      expected: expected.native,
      roman: expected.roman,
      language,
      others: natives.filter((native) => native !== expected.native),
    });
    const stars = scoreSpeech(target(word), heard).stars;
    // The same audio, scored as if the child had been asked for the next word.
    const other = words[(index + 1) % words.length];
    const wrongStars = scoreSpeech(target(other), heard).stars;

    if (stars === 3) right++;
    else failures.push(`${language} correct→${stars}★  "${word.native}" (${WORDS[index]}) heard "${heard}"`);
    if (wrongStars <= 1) rejected++;
    else failures.push(`${language} wrong→${wrongStars}★  asked "${other.native}" heard "${heard}"`);
  }
  console.log(`${language}  said correctly → 3★: ${right}/${words.length}   different word → 0–1★: ${rejected}/${words.length}   [${natives.join(", ")}]`);
}

async function checkWriting(language: LanguageCode) {
  const home = language === "en-IN" ? "hi-IN" : "en-IN";
  try {
    const story = await post<{ title: string; lines: Word[] }>("/api/story", {
      theme: "animal friends in an Indian jungle helping each other", language, homeLanguage: home,
    });
    const shown = story.lines.map((line) => `   ${line.native}  |  ${line.roman}  |  ${line.meaning || "(not sure)"}`);
    console.log(`\nstory ${language}: "${story.title}"\n${shown.join("\n")}`);
    if (story.lines.length < 4) failures.push(`${language} story has only ${story.lines.length} lines`);

    // Several turns, because a chat can start well and then fall back to "How are you?" every time.
    const messages: { role: string; content: string }[] = [];
    let fallbacks = 0;
    for (const english of ["Hello", "Mango", "Let us play", "Dog"]) {
      messages.push({ role: "user", content: teachWord(english, language, home).native });
      const buddy = await post<{ reply: string; meaning: string; written: string }>("/api/buddy", { messages, language, homeLanguage: home });
      messages.push({ role: "assistant", content: buddy.written });
      if (buddy.reply === teachWord("How are you?", language, home).native) fallbacks++;
      console.log(`buddy ${language}: ${buddy.reply}  |  ${buddy.meaning}`);
    }
    if (fallbacks > 1) failures.push(`${language} buddy fell back ${fallbacks} times in 4`);
  } catch (error) {
    failures.push(`${language} story/buddy ${(error as Error).message}`);
    console.log(`story/buddy ${language} FAILED: ${(error as Error).message.slice(0, 200)}`);
  }
}

/** A few languages at a time, which stays inside Sarvam's rate limits. */
const LANGUAGES_AT_ONCE = 3;
const queue = [...(only ?? LANGUAGES)];

async function work() {
  for (let language = queue.shift(); language; language = queue.shift()) {
    try {
      await checkLanguage(language);
    } catch (error) {
      failures.push(`${language} ${(error as Error).message}`);
    }
    await checkWriting(language);
  }
}
await Promise.all(Array.from({ length: LANGUAGES_AT_ONCE }, work));

console.log(`\n${calls} route calls. ${failures.length} problems.`);
for (const failure of failures) console.log(" - " + failure);
