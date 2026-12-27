/**
 * Browser-side helpers for calling Shiksha's own API routes.
 * The browser never talks to Sarvam directly, so the API key stays on the server.
 */
import type { LanguageCode } from "./languages";
import type { BookPage, BuddyMessage, Story } from "@/types";

async function postJson<T>(path: string, body: unknown): Promise<T> {
  const response = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!response.ok) throw new Error(await readError(response));
  return response.json() as Promise<T>;
}

async function readError(response: Response): Promise<string> {
  try {
    const data = await response.json();
    return data.error ?? "Something went wrong.";
  } catch {
    return "Something went wrong.";
  }
}

/** Text → spoken audio (Sarvam Bulbul). A GET request, so repeated words come from cache. */
export async function fetchSpeech(text: string, language: LanguageCode): Promise<Blob> {
  const query = new URLSearchParams({ text, language });
  const response = await fetch(`/api/speak?${query}`);
  if (!response.ok) throw new Error(await readError(response));
  return response.blob();
}

export type Heard = {
  transcript: string;
  /** The language Sarvam detected in the clip, e.g. "hi-IN". */
  languageCode: string | null;
};

/**
 * Recorded audio → text (Sarvam Saaras).
 * Leave `language` out to let Sarvam detect which language the child spoke.
 */
export async function transcribe(audio: Blob, language?: LanguageCode): Promise<Heard> {
  const form = new FormData();
  form.append("audio", audio, "speech");
  if (language) form.append("language", language);
  const response = await fetch("/api/listen", { method: "POST", body: form });
  if (!response.ok) throw new Error(await readError(response));
  return response.json() as Promise<Heard>;
}

/** A photo of a school book page → its lines and a few words to practise (Sarvam Vision). */
export async function fetchBookPage(
  photo: Blob,
  language: LanguageCode,
  homeLanguage: LanguageCode,
): Promise<BookPage> {
  const form = new FormData();
  form.append("photo", photo, "page.jpg");
  form.append("language", language);
  form.append("homeLanguage", homeLanguage);
  const response = await fetch("/api/book", { method: "POST", body: form });
  if (!response.ok) throw new Error(await readError(response));
  return response.json() as Promise<BookPage>;
}

/** A fresh short story at the child's level (Sarvam chat model). */
export function fetchStory(
  theme: string,
  language: LanguageCode,
  homeLanguage: LanguageCode,
): Promise<Story> {
  return postJson("/api/story", { theme, language, homeLanguage });
}

/** The next line from Mitthu the parrot in a spoken conversation. */
export function fetchBuddyReply(
  messages: BuddyMessage[],
  language: LanguageCode,
  homeLanguage: LanguageCode,
): Promise<{ reply: string; meaning: string }> {
  return postJson("/api/buddy", { messages, language, homeLanguage });
}
