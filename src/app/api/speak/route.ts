import { synthesizeSpeech } from "@/lib/sarvam/client";
import { requireLanguage, requireText, route } from "@/lib/server/http";
import { MAX_SPOKEN_LENGTH } from "@/lib/text";

/**
 * GET /api/speak?text=…&language=hi-IN → MP3 audio. The same text always sounds the same, so it is
 * cached for a year by the browser and the CDN: a word is paid for once, however many children listen.
 */
export const GET = route(1, async (request) => {
  const { searchParams } = new URL(request.url);
  const text = requireText(searchParams.get("text"), "text", MAX_SPOKEN_LENGTH);
  const language = requireLanguage(searchParams.get("language"), "language");
  return new Response(new Uint8Array(await synthesizeSpeech(text, language)), {
    headers: { "Content-Type": "audio/mpeg", "Cache-Control": "public, max-age=31536000, s-maxage=31536000, immutable" },
  });
});
