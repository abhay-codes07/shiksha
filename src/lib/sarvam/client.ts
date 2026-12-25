import "server-only";
import { SarvamAIClient } from "sarvamai";

/** Every Sarvam model Shiksha uses, in one place so upgrading is a one-line change. */
export const MODELS = {
  speechToText: "saaras:v4",
  textToSpeech: "bulbul:v4-flash",
  translate: "mayura:v1",
  chat: "sarvam-105b",
} as const;

export class MissingApiKeyError extends Error {
  constructor() {
    super("SARVAM_API_KEY is not set.");
  }
}

let client: SarvamAIClient | null = null;

/** One shared Sarvam client. The key is read on the server only and never sent to the browser. */
export function getSarvam(): SarvamAIClient {
  const apiSubscriptionKey = process.env.SARVAM_API_KEY;
  if (!apiSubscriptionKey) throw new MissingApiKeyError();
  client ??= new SarvamAIClient({ apiSubscriptionKey });
  return client;
}
