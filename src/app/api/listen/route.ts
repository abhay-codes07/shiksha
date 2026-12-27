import { transcribeSpeech } from "@/lib/sarvam/client";
import { requireFile, requireLanguage, route } from "@/lib/server/http";

/** POST /api/listen (multipart: audio, optional language) → { transcript, languageCode }. The clip is never stored. */
export const POST = route(1, async (request) => {
  const form = await request.formData();
  const audio = requireFile(form.get("audio"), "No audio was received.", "The recording is too long.");
  const language = form.get("language");
  return Response.json(await transcribeSpeech(audio, language ? requireLanguage(language, "language") : undefined));
});
