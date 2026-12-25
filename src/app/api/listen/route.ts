import { BadRequestError, requireLanguage, route } from "@/lib/server/http";
import { transcribeSpeech } from "@/lib/sarvam/speech";

const SARVAM_CALLS = 1;
const MAX_AUDIO_BYTES = 4 * 1024 * 1024;

/**
 * POST /api/listen (multipart: audio, optional language) → { transcript, languageCode }.
 * The clip is passed straight to Sarvam and never written to disk or stored.
 */
export const POST = route(SARVAM_CALLS, async (request) => {
  const form = await request.formData();
  const audio = form.get("audio");
  const languageField = form.get("language");

  if (!(audio instanceof File) || audio.size === 0) {
    throw new BadRequestError("No audio was received.");
  }
  if (audio.size > MAX_AUDIO_BYTES) throw new BadRequestError("The recording is too long.");

  const language = languageField ? requireLanguage(languageField, "language") : undefined;
  return Response.json(await transcribeSpeech(audio, language));
});
