/** Browser-side calls to Shiksha's own API routes. The browser never talks to Sarvam directly. */
import type { BookPage, BuddyMessage, Story } from "@/types";
import type { LanguageCode } from "./languages";

const UNKNOWN = "Something went wrong. Please try again.";
const OFFLINE = "I can't reach the internet. Check the connection and try again.";

/** A failure whose message is written for a child. Any other error holds the browser's own technical words. */
class ChildError extends Error {}

/** What to tell the child about a failure. */
export const errorText = (cause: unknown, fallback = UNKNOWN) => (cause instanceof ChildError ? cause.message : fallback);

async function call(path: string, body?: FormData | object): Promise<Response> {
  const isForm = body instanceof FormData;
  const response = await fetch(path, body && {
    method: "POST",
    headers: isForm ? undefined : { "Content-Type": "application/json" },
    body: isForm ? body : JSON.stringify(body),
  }).catch(() => { throw new ChildError(OFFLINE); });
  if (response.ok) return response;
  const data = await response.json().catch(() => null);
  throw new ChildError(data?.error ?? UNKNOWN);
}

/** Text → spoken audio. A GET request, so repeated words come from cache. */
export async function fetchSpeech(text: string, language: LanguageCode): Promise<Blob> {
  return (await call(`/api/speak?${new URLSearchParams({ text, language })}`)).blob();
}

/** Recorded audio → text. Leave `language` out to detect which language the child spoke. */
export async function transcribe(
  audio: Blob,
  language?: LanguageCode,
): Promise<{ transcript: string; languageCode: string | null }> {
  const form = new FormData();
  form.append("audio", audio, "speech");
  if (language) form.append("language", language);
  return (await call("/api/listen", form)).json();
}

/** A photo of a school book page → its lines and a few words to practise. */
export async function fetchBookPage(photo: Blob, language: LanguageCode, homeLanguage: LanguageCode): Promise<BookPage> {
  const form = new FormData();
  form.append("photo", photo, "page.jpg");
  form.append("language", language);
  form.append("homeLanguage", homeLanguage);
  return (await call("/api/book", form)).json();
}

export async function fetchStory(theme: string, language: LanguageCode, homeLanguage: LanguageCode): Promise<Story> {
  return (await call("/api/story", { theme, language, homeLanguage })).json();
}

/** The next line from Mitthu the parrot in a spoken conversation. */
export async function fetchBuddyReply(
  messages: BuddyMessage[],
  language: LanguageCode,
  homeLanguage: LanguageCode,
): Promise<{ reply: string; meaning: string; written: string }> {
  return (await call("/api/buddy", { messages, language, homeLanguage })).json();
}
