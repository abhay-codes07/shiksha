import { BadRequestError, requireLanguage, requireText, route } from "@/lib/server/http";
import { teachWord } from "@/lib/lessons";
import { explainAtHome } from "@/lib/sarvam/text";
import { replyAsBuddy } from "@/lib/sarvam/tutor";
import { fitForSpeech } from "@/lib/speakable";
import type { BuddyMessage } from "@/types";

/** A chat reply and its check, then the meaning in the home language and a check of that. */
const SARVAM_CALLS = 4;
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

  const lines = await replyAsBuddy(messages, language);
  if (!lines) {
    // Nothing Mitthu came up with passed the checks, so he says something we know is right.
    const { native, meaning } = teachWord("How are you?", language, homeLanguage);
    return Response.json({ reply: native, meaning });
  }

  // The reply is spoken and sent back as history, so it must fit the limits of both routes.
  const reply = fitForSpeech(lines.map((line) => line.native).join(" "));
  const meanings = await explainAtHome(lines.map((line) => line.english), homeLanguage);
  const meaning = meanings.every((line) => line !== null) ? meanings.join(" ") : "";
  return Response.json({ reply, meaning });
});
