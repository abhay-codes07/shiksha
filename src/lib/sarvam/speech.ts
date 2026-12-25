import "server-only";
import type { LanguageCode } from "@/lib/languages";
import { getSarvam, MODELS } from "./client";

/** Slightly slower than normal speech, so new sounds are easy to catch. */
const KID_FRIENDLY_PACE = 0.9;

/** Text → MP3 audio, spoken by Sarvam Bulbul. */
export async function synthesizeSpeech(text: string, language: LanguageCode): Promise<Buffer> {
  const response = await getSarvam().textToSpeech.convert({
    text,
    language_code: language,
    model: MODELS.textToSpeech,
    pace: KID_FRIENDLY_PACE,
    output_audio_codec: "mp3",
  });
  return Buffer.from(response.audios[0], "base64");
}

export type Transcript = {
  transcript: string;
  /** The language Sarvam detected in the clip, e.g. "hi-IN". */
  languageCode: string | null;
};

/**
 * Recorded audio → text, by Sarvam Saaras.
 * Pass `language` when you know what the child is trying to say; leave it out to auto-detect.
 */
export async function transcribeSpeech(audio: File, language?: LanguageCode): Promise<Transcript> {
  // Browsers label clips "audio/webm;codecs=opus"; Sarvam accepts only the part before ";".
  const file = new File([audio], audio.name, { type: audio.type.split(";")[0] });
  const response = await getSarvam().speechToText.transcribe({
    file,
    model: MODELS.speechToText,
    mode: "transcribe",
    language_code: language ?? "unknown",
  });
  return { transcript: response.transcript, languageCode: response.language_code ?? null };
}
