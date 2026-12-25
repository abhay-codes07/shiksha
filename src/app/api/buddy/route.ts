import { BadRequestError, requireLanguage, requireText, route } from "@/lib/server/http";
import { translateText } from "@/lib/sarvam/text";
import { replyAsBuddy } from "@/lib/sarvam/tutor";
import { fitForSpeech } from "@/lib/speakable";
import type { BuddyMessage } from "@/types";

/** One chat reply and its translation. */
const SARVAM_CALLS = 2;
const MAX_MESSAGES = 8;
const MAX_MESSAGE_LENGTH = 500;

/** POST /api/buddy { messages, language, homeLanguage } → { reply, meaning } */
export const POST = route(SARVAM_CALLS, async (request) => {
  const body = await request.json();
  const language = requireLanguage(body.language, "language");
  const homeLanguage = requireLanguage(body.homeLanguage, "homeLanguage");

  if (!Array.isArray(body.messages) || body.messages.length === 0) {
    throw new BadRequestError('"messages" is required.');
  }
  const messages: BuddyMessage[] = body.messages
    .slice(-MAX_MESSAGES)
    .map((message: { role?: unknown; content?: unknown }) => ({
      role: message.role === "assistant" ? "assistant" : "user",
      content: requireText(message.content, "messages", MAX_MESSAGE_LENGTH),
    }));

  // The reply is spoken and sent back as history, so it must fit the limits of both routes.
  const reply = fitForSpeech(await replyAsBuddy(messages, language));
  if (!reply) throw new Error("Mitthu had nothing to say.");

  const meaning = await translateText(reply, language, homeLanguage);
  return Response.json({ reply, meaning });
});
