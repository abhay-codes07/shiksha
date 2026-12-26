import "server-only";
import { getLanguage, type LanguageCode } from "@/lib/languages";
import type { BuddyMessage } from "@/types";
import { getSarvam, MODELS } from "./client";

/** Rules every prompt shares, so nothing unsuitable for a young child is ever written. */
const CHILD_SAFETY_RULES = `You are writing for children aged 5 to 10.
Always be kind, cheerful and encouraging.
Never write anything scary, violent, romantic, political or religiously divisive.
Never guess whether the child is a boy or a girl; use words that fit any child.
Never ask for personal details such as full name, address, school, phone number or photos.
If the child raises a worrying or grown-up topic, gently suggest they talk to a parent or teacher.`;

const STORY_SENTENCES = 5;

async function ask(system: string, messages: BuddyMessage[], maxTokens: number): Promise<string> {
  const response = await getSarvam().chat.completions({
    model: MODELS.chat,
    messages: [{ role: "system", content: system }, ...messages],
    temperature: 0.7,
    max_tokens: maxTokens,
    // null switches the model's thinking off. Left on, it spends every token thinking and
    // returns no reply; the SDK's types do not list null, but the API requires it.
    reasoning_effort: null as unknown as undefined,
  });
  return response.choices[0]?.message.content?.trim() ?? "";
}

/**
 * Writes a very short story in the language being learnt.
 * Returns the title followed by one sentence per entry.
 */
export async function writeStory(
  theme: string,
  language: LanguageCode,
): Promise<{ title: string; sentences: string[] }> {
  const { name } = getLanguage(language);
  const system = `${CHILD_SAFETY_RULES}

Write a tiny story in ${name}, using ${name} script only.
The story is about: ${theme}.
Use very simple everyday words and short sentences of at most 8 words.
Output exactly ${STORY_SENTENCES + 1} lines and nothing else:
line 1 is a short title, then ${STORY_SENTENCES} lines with one sentence each.
No numbering, no quotes, no English, no blank lines.`;

  const text = await ask(system, [{ role: "user", content: "Please write the story." }], 600);
  const [title, ...sentences] = text
    .split("\n")
    .map((line) => line.replace(/^[\s\d.)#*-]+/, "").trim())
    .filter(Boolean);

  return { title: title ?? "", sentences: sentences.slice(0, STORY_SENTENCES) };
}

/** Mitthu's next line in a conversation: short, simple, and always ending with a question. */
export async function replyAsBuddy(
  messages: BuddyMessage[],
  language: LanguageCode,
): Promise<string> {
  const { name } = getLanguage(language);
  const system = `${CHILD_SAFETY_RULES}

You are Mitthu, a friendly talking parrot who helps a child practise ${name}.
Reply only in ${name}, using ${name} script, even if the child speaks another language.
Reply with one or two very short, simple sentences, then ask one easy question to keep talking.
Do not use emojis, lists or English words.`;

  return ask(system, messages, 300);
}
