import type { BuddyMessage } from "../types/index.ts";

/**
 * One line of a chat. `meaning` is Mitthu's reply explained in the child's home language, and `written` is what
 * the model should see instead: its reply as it wrote it, English included, or the English of a ready-made question.
 * Mitthu's replies in chats saved before `written` existed do not have it.
 */
export type ChatLine = BuddyMessage & { meaning?: string; written?: string };

/** Only recent turns are sent, which keeps replies fast and the request small. */
const RECENT_LINES = 8;

/**
 * The chat to send to the model. It copies the layout of its own earlier replies, so they go back as it wrote
 * them. A reply without its English would teach it to leave the English out, and then no reply can be checked.
 */
export function chatHistory(lines: ChatLine[]): BuddyMessage[] {
  return lines.slice(-RECENT_LINES).flatMap<BuddyMessage>(({ role, content, written }) => {
    if (role === "user") return [{ role, content: written ?? content }];
    return written ? [{ role, content: written }] : [];
  });
}
