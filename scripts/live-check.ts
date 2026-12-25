/**
 * Live check against the real Sarvam API, through the app's own routes.
 * Start the app first (npm run build && npm run start -- -p 3210), then:
 *
 *   node scripts/live-check.ts http://localhost:3210
 *
 * For every language it translates a few lesson words, has Bulbul speak each one, sends that
 * audio to Saaras, and scores the transcript — a correct answer should earn three stars, and
 * the audio of a different word should not. It then asks for one story and one chat reply.
 */
import { scoreSpeech } from "../src/lib/scoring.ts";

const base = process.argv[2] ?? "http://localhost:3210";
const only = process.argv[3]?.split(",");
const LANGUAGES = ["hi-IN", "bn-IN", "ta-IN", "te-IN", "kn-IN", "ml-IN", "mr-IN", "gu-IN", "pa-IN", "od-IN", "en-IN"];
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

async function checkLanguage(language: string) {
  const home = language === "en-IN" ? "hi-IN" : "en-IN";
  const { words } = await post<{ words: Word[] }>("/api/words", { words: WORDS, language, homeLanguage: home });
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

for (const language of only ?? LANGUAGES) {
  try {
    await checkLanguage(language);
  } catch (error) {
    failures.push(`${language} ${(error as Error).message}`);
    console.log(`${language}  FAILED: ${(error as Error).message.slice(0, 200)}`);
  }
}

for (const language of only ?? ["hi-IN", "ta-IN", "en-IN"]) {
  const home = language === "en-IN" ? "hi-IN" : "en-IN";
  try {
    const story = await post<{ title: string; lines: Word[] }>("/api/story", {
      theme: "animal friends in an Indian jungle helping each other", language, homeLanguage: home,
    });
    console.log(`\nstory ${language}: "${story.title}" — ${story.lines.length} lines`);
    for (const line of story.lines) console.log(`   ${line.native}  |  ${line.roman}  |  ${line.meaning}`);
    if (story.lines.length < 3) failures.push(`${language} story has only ${story.lines.length} lines`);

    const buddy = await post<{ reply: string; meaning: string }>("/api/buddy", {
      messages: [{ role: "user", content: "Hello Mitthu!" }], language, homeLanguage: home,
    });
    console.log(`buddy ${language}: ${buddy.reply}  |  ${buddy.meaning}`);
  } catch (error) {
    failures.push(`${language} ${(error as Error).message}`);
    console.log(`story/buddy ${language} FAILED: ${(error as Error).message.slice(0, 200)}`);
  }
}

console.log(`\n${calls} route calls. ${failures.length} problems.`);
for (const failure of failures) console.log(" - " + failure);
