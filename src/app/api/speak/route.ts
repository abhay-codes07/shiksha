import { requireLanguage, requireText, route } from "@/lib/server/http";
import { synthesizeSpeech } from "@/lib/sarvam/speech";
import { MAX_SPOKEN_LENGTH } from "@/lib/speakable";

const SARVAM_CALLS = 1;
const ONE_YEAR_SECONDS = 60 * 60 * 24 * 365;

/**
 * GET /api/speak?text=…&language=hi-IN → MP3 audio.
 * The same text always sounds the same, so the audio is cached by the browser and the CDN:
 * a word is paid for once, however many children listen to it.
 */
export const GET = route(SARVAM_CALLS, async (request) => {
  const { searchParams } = new URL(request.url);
  const text = requireText(searchParams.get("text"), "text", MAX_SPOKEN_LENGTH);
  const language = requireLanguage(searchParams.get("language"), "language");

  const audio = await synthesizeSpeech(text, language);

  return new Response(new Uint8Array(audio), {
    headers: {
      "Content-Type": "audio/mpeg",
      "Cache-Control": `public, max-age=${ONE_YEAR_SECONDS}, s-maxage=${ONE_YEAR_SECONDS}, immutable`,
    },
  });
});
