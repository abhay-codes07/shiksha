import "server-only";
import { SarvamAIClient } from "sarvamai";
import type { LanguageCode } from "@/lib/languages";
import { FriendlyError } from "@/lib/server/usage";
import type { PageBlock } from "@/lib/text";
import type { BuddyMessage } from "@/types";

/** Every call Shiksha makes to Sarvam is in this file. The key never reaches the browser. */
let client: SarvamAIClient | null = null;

/** Sarvam limits calls per minute. Waits of about 1, 2 and 4 seconds get past a short rush without keeping a child waiting long. */
const MAX_RETRIES = 3;

function getSarvam(): SarvamAIClient {
  const apiSubscriptionKey = process.env.SARVAM_API_KEY;
  if (!apiSubscriptionKey) {
    throw new FriendlyError("Shiksha is not set up yet. Ask a grown-up to add the SARVAM_API_KEY.", 503);
  }
  return (client ??= new SarvamAIClient({ apiSubscriptionKey, maxRetries: MAX_RETRIES }));
}

/** Text → MP3 audio (Bulbul), slightly slower than normal speech so new sounds are easy to catch. */
export async function synthesizeSpeech(text: string, language: LanguageCode): Promise<Buffer> {
  const { audios } = await getSarvam().textToSpeech.convert({
    text, language_code: language, model: "bulbul:v4-flash", pace: 0.9, output_audio_codec: "mp3",
  });
  return Buffer.from(audios[0], "base64");
}

/** Recorded audio → text (Saaras). Leave `language` out to detect which one the child spoke. */
export async function transcribeSpeech(audio: File, language?: LanguageCode) {
  const response = await getSarvam().speechToText.transcribe({
    // Browsers label clips "audio/webm;codecs=opus"; Sarvam accepts only the part before ";".
    file: new File([audio], audio.name, { type: audio.type.split(";")[0] }),
    model: "saaras:v4", mode: "transcribe", language_code: language ?? "unknown",
  });
  return { transcript: response.transcript, languageCode: response.language_code ?? null };
}

export async function translate(text: string, from: LanguageCode, to: LanguageCode): Promise<string> {
  const response = await getSarvam().text.translate({
    input: text, source_language_code: from, target_language_code: to, model: "mayura:v1",
  });
  return response.translated_text;
}

export async function ask(system: string, messages: BuddyMessage[], maxTokens: number, temperature: number): Promise<string> {
  const response = await getSarvam().chat.completions({
    model: "sarvam-105b",
    messages: [{ role: "system", content: system }, ...messages],
    temperature,
    max_tokens: maxTokens,
    // null switches the model's thinking off. Left on, it spends every token thinking and
    // returns no reply; the SDK's types do not list null, but the API requires it.
    reasoning_effort: null as unknown as undefined,
  });
  return response.choices[0]?.message.content?.trim() ?? "";
}

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

/** Reads the printed text on a photo of a page (Sarvam Vision), usually in one or two seconds. */
export async function readPage(photo: Blob, language: LanguageCode): Promise<PageBlock[]> {
  const { docAi } = getSarvam();
  const { job_id } = await docAi.parse({
    // The file gets a fixed name, so nothing about the child's device is passed on.
    file: [new File([photo], "page.jpg", { type: photo.type })],
    language, output_format: "json", content_type: "printed", auto_orient: true,
  });

  const deadline = Date.now() + 30_000;
  await wait(800);
  while (["pending", "running"].includes((await docAi.getStatus(job_id)).status)) {
    if (Date.now() > deadline) throw new FriendlyError("That page is taking too long to read. Please try again.", 502);
    await wait(600);
  }
  const results = await docAi.getResults(job_id);
  if (results.type !== "digitise") return [];
  return results.documents.flatMap((document) => document.pages ?? []).flatMap((page) => page.blocks ?? []);
}
