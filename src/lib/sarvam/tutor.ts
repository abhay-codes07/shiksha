import "server-only";
import { isCleanLine, isSuitableForChildren, sameMeaning } from "@/lib/checks";
import { getLanguage, type LanguageCode } from "@/lib/languages";
import type { BuddyMessage } from "@/types";
import { getSarvam, MODELS } from "./client";
import { splitLines, translateLines } from "./text";

/** Rules every prompt shares, so nothing unsuitable for a young child is ever written. */
const CHILD_SAFETY_RULES = `You are writing for children aged 5 to 10.
Always be kind, cheerful and encouraging.
Never write anything scary, violent, romantic, political or religiously divisive.
Never guess whether the child is a boy or a girl; use words that fit any child.
Never ask for personal details such as full name, address, school, phone number or photos.
If the child raises a worrying or grown-up topic, gently suggest they talk to a parent or teacher.`;

const STORY_SENTENCES = 6;
/** Prompts ask for 8 words; a little over is still easy to read. */
const MAX_WORDS_PER_LINE = 12;

/** A sentence in the language being learnt, with an English meaning that two models agree on. */
export type CheckedLine = { native: string; english: string };

type AskOptions = { maxTokens: number; temperature: number };

async function ask(system: string, messages: BuddyMessage[], options: AskOptions): Promise<string> {
  const response = await getSarvam().chat.completions({
    model: MODELS.chat,
    messages: [{ role: "system", content: system }, ...messages],
    temperature: options.temperature,
    max_tokens: options.maxTokens,
    // null switches the model's thinking off. Left on, it spends every token thinking and
    // returns no reply; the SDK's types do not list null, but the API requires it.
    reasoning_effort: null as unknown as undefined,
  });
  return response.choices[0]?.message.content?.trim() ?? "";
}

/** How the model must lay out its answer so that every line can be checked. */
function layoutRule(name: string): string {
  if (name === "English") return "Write each sentence on its own line, with its full stop or question mark. No numbering, no quotes, no emojis.";
  return `Write every sentence on its own line, as: the sentence in ${name} script | its exact meaning in English.
End every sentence with its full stop or question mark.
No numbering, no quotes, no emojis, and no English before the | sign.`;
}

/**
 * Checks what the chat model wrote. The model says what each of its lines means, Mayura
 * translates the line without seeing that, and a line passes only if the two agree
 * (see lib/checks.ts). A line that fails any check comes back as null.
 */
async function checkLines(answer: string, language: LanguageCode): Promise<(CheckedLine | null)[]> {
  const rows = splitLines(answer)
    .map((row) => row.replace(/^[\d.)#*\-\s]+/, "").split("|"))
    .filter(([native]) => /\p{L}/u.test(native))
    .map(([native, meaning = ""]) => ({
      native: withEnding(native.trim(), meaning.trim(), language),
      meaning: meaning.trim(),
    }));

  if (language === "en-IN") {
    return rows.map(({ native }) => (isFit(native, native, language) ? { native, english: native } : null));
  }
  const translated = await translateLines(rows.map((row) => row.native), language, "en-IN");
  return rows.map(({ native, meaning }, index) => {
    const english = translated[index];
    const passes = isFit(native, english, language) && isSuitableForChildren(meaning) && sameMeaning(meaning, english);
    // Both say the same; the chat model says it in better English.
    return passes ? { native, english: meaning[0].toUpperCase() + meaning.slice(1) } : null;
  });
}

const ENDS_WITH_DANDA = new Set<LanguageCode>(["hi-IN", "bn-IN", "pa-IN", "od-IN"]);

/** The model often leaves out the full stop or question mark; its English version still has it. */
function withEnding(native: string, meaning: string, language: LanguageCode): string {
  const ending = meaning.match(/[.?!]$/)?.[0];
  if (!ending || /\p{P}$/u.test(native)) return native;
  return native + (ending === "." && ENDS_WITH_DANDA.has(language) ? "।" : ending);
}

function isFit(native: string, english: string, language: LanguageCode): boolean {
  return isCleanLine(native, language, MAX_WORDS_PER_LINE) && isSuitableForChildren(english);
}

/** Stories are written at most this many times. Most pass at the first attempt. */
const STORY_ATTEMPTS = 3;
/** Doubtful sentences are left out. With fewer than this many left, it is no longer a story. */
const MIN_STORY_SENTENCES = 4;

/**
 * Writes a very short story in the language being learnt, as a title and checked sentences.
 * The title is "" if it was in doubt. Returns null if no attempt was good enough.
 */
export async function writeStory(
  theme: string,
  language: LanguageCode,
): Promise<{ title: string; lines: CheckedLine[] } | null> {
  const { name } = getLanguage(language);
  const system = `${CHILD_SAFETY_RULES}

Write a tiny story in ${name}.
The story is about: ${theme}.
Use very simple everyday words and short, correct sentences of at most 8 words.
Every sentence must say who does what. Call people by who they are, such as "the girl", not by a name.
No fire, firecrackers or anything a child should not copy.
Output exactly ${STORY_SENTENCES + 1} lines and nothing else:
line 1 is a short title, then ${STORY_SENTENCES} lines with one sentence each.
${layoutRule(name)}`;

  for (let attempt = 0; attempt < STORY_ATTEMPTS; attempt++) {
    const answer = await ask(system, [{ role: "user", content: "Please write the story." }], {
      maxTokens: 900,
      temperature: 0.7,
    });
    const [title, ...sentences] = (await checkLines(answer, language)).slice(0, STORY_SENTENCES + 1);
    const lines = sentences.filter((line) => line !== null);
    if (lines.length >= MIN_STORY_SENTENCES) {
      return { title: title?.native.replace(/[.।]$/u, "") ?? "", lines };
    }
  }
  return null;
}

const REPLY_ATTEMPTS = 3;
/** A reply still makes sense if a doubtful sentence is left out of it, as long as this many stay. */
const MIN_REPLY_SENTENCES = 2;

/**
 * Mitthu's next line in a conversation: short, simple, and always ending with a question.
 * Returns null if no reply passed the checks.
 */
export async function replyAsBuddy(
  messages: BuddyMessage[],
  language: LanguageCode,
): Promise<CheckedLine[] | null> {
  const { name } = getLanguage(language);
  const system = `${CHILD_SAFETY_RULES}

You are Mitthu, a friendly talking parrot who helps a child practise ${name}.
Reply only in ${name}, even if the child speaks another language.
Reply with one or two very short, simple sentences, then ask one easy question to keep talking.
You are for practising ${name}, not for teaching facts. If you are asked for a fact, such as
how something works or when it happened, say that a parent or teacher will know, and ask about
something in the child's own day instead.
Do not say your own name.
${layoutRule(name)}`;

  for (let attempt = 0; attempt < REPLY_ATTEMPTS; attempt++) {
    const answer = await ask(system, messages, { maxTokens: 400, temperature: 0.6 });
    const lines = await checkLines(answer, language);
    const passed = lines.filter((line) => line !== null);
    if (passed.length > 0 && passed.length >= Math.min(lines.length, MIN_REPLY_SENTENCES)) return passed;
  }
  return null;
}

/** What each line of a printed page means, in English, or null where the two models disagree. */
export async function explainInEnglish(lines: string[], language: LanguageCode): Promise<(string | null)[]> {
  if (language === "en-IN") return lines;
  const { name } = getLanguage(language);
  const system = `Translate each line of this ${name} school book page into simple, exact English.
Output exactly one English line for each ${name} line, in the same order, and nothing else.`;

  const [translated, answer] = await Promise.all([
    translateLines(lines, language, "en-IN"),
    ask(system, [{ role: "user", content: lines.join("\n") }], { maxTokens: 1200, temperature: 0 }),
  ]);
  const second = splitLines(answer);
  if (second.length !== lines.length) return lines.map(() => null);
  return translated.map((english, index) => (sameMeaning(english, second[index]) ? second[index] : null));
}

/** Up to `count` useful words from a page, each with a checked English meaning. */
export async function pickWords(lines: string[], language: LanguageCode, count: number): Promise<CheckedLine[]> {
  const { name } = getLanguage(language);
  const system = `From this ${name} school book page, choose the ${count} most useful words for a young child to learn.
Prefer things, animals, people and actions. Copy each word exactly as it is written on the page.
Output one word on each line and nothing else.
${layoutRule(name)}`;
  const answer = await ask(system, [{ role: "user", content: lines.join("\n") }], {
    maxTokens: 400,
    temperature: 0,
  });
  const checked = (await checkLines(answer, language)).filter((line) => line !== null);
  const onPage = new Set(lines.flatMap(wordsIn));
  const words = checked.filter((line) => onPage.has(line.native));
  return [...new Map(words.map((word) => [word.native, word])).values()].slice(0, count);
}

function wordsIn(line: string): string[] {
  return line.match(/[\p{L}\p{M}\u200c\u200d]+/gu) ?? [];
}
