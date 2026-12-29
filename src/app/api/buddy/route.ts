import { teachWord } from "@/lib/lessons";
import { asWritten, explainAtHome, replyAsBuddy } from "@/lib/sarvam/tutor";
import { FriendlyError, requireLanguage, requireText, route } from "@/lib/server/http";
import { fitForSpeech } from "@/lib/text";
import type { BuddyMessage } from "@/types";

/** POST /api/buddy { messages, language, homeLanguage } → { reply, meaning, written }. Costs a reply, its meaning and a check of each. */
export const POST = route(4, async (request) => {
  const body = await request.json();
  const language = requireLanguage(body.language, "language");
  const home = requireLanguage(body.homeLanguage, "homeLanguage");
  if (!Array.isArray(body.messages) || body.messages.length === 0) throw new FriendlyError('"messages" is required.');
  const messages: BuddyMessage[] = body.messages.slice(-8).map((message: Record<string, unknown>) => ({
    role: message.role === "assistant" ? "assistant" : "user",
    content: requireText(message.content, "messages", 2000),
  }));

  const lines = await replyAsBuddy(messages, language);
  if (!lines) {
    // Nothing Mitthu came up with passed the checks, so he says something we know is right.
    const { native, meaning } = teachWord("How are you?", language, home);
    return Response.json({ reply: native, meaning, written: asWritten([{ native, english: "How are you?" }], language) });
  }
  // The reply is spoken, so it must fit the limit of that route.
  const reply = fitForSpeech(lines.map((line) => line.native).join(" "));
  const meanings = await explainAtHome(lines.map((line) => line.english), home);
  return Response.json({ reply, meaning: meanings.includes(null) ? "" : meanings.join(" "), written: asWritten(lines, language) });
});
