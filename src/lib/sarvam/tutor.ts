import "server-only";
import { isCleanLine, isSuitableForChildren, sameMeaning } from "@/lib/checks";
import { getLanguage, type LanguageCode } from "@/lib/languages";
import { tidyTranslation } from "@/lib/text";
import type { BuddyMessage } from "@/types";
import { ask, translate } from "./client";

/** Rules every prompt shares, so nothing unsuitable for a young child is ever written. */
const CHILD_SAFETY_RULES = `You are writing for children aged 5 to 10.
Always be kind, cheerful and encouraging.
Never write anything scary, violent, romantic, political or religiously divisive.
Never guess whether the child is a boy or a girl; use words that fit any child.
Never ask for personal details such as full name, address, school, phone number or photos.
If the child raises a worrying or grown-up topic, gently suggest they talk to a parent or teacher.`;

const STORY_SENTENCES = 6;
/** Stories and replies are written at most this many times. Most pass at the first attempt. */
const ATTEMPTS = 3;
/** More than any prompt asks for. The model sometimes rambles on, and Mayura refuses over 2,000 characters. */
const MAX_LINES = 10;

/** A sentence in the language being learnt, with an English meaning that two models agree on. */
export type CheckedLine = { native: string; english: string };

const says = (content: string): BuddyMessage[] => [{ role: "user", content }];
const splitLines = (text: string) => text.split("\n").map((line) => line.trim()).filter(Boolean);
const passed = <T>(items: (T | null)[]) => items.filter((item) => item !== null);

/**
 * Translates several lines with Mayura in one call, which is quicker and gives it context. Full stops
 * are left off because Mayura takes them as a sign to run the lines into one paragraph.
 */
async function translateLines(lines: string[], from: LanguageCode, to: LanguageCode): Promise<string[]> {
  if (from === to || lines.length === 0) return lines;
  const sent = lines.map((line) => line.replace(/\s+/g, " ").replace(/[\s.।॥]+$/u, ""));
  let translated = splitLines(await translate(sent.join("\n"), from, to));
  if (translated.length !== lines.length) {
    translated = await Promise.all(sent.map((line) => translate(line, from, to)));
  }
  return translated.map((line, index) => {
    // A translated sentence should end the way the original did.
    const ending = lines[index].trim().match(/[?!.।॥]$/u)?.[0] ?? "";
    return tidyTranslation(line).replace(/[\s.।॥?!]+$/u, "") + ending.replace(/[।॥]/u, ".");
  });
}

/**
 * Checked English lines in the child's home language. Each is translated back into English; if that
 * no longer says the same thing, or the English was already in doubt (null), it is null.
 */
export async function explainAtHome(english: (string | null)[], home: LanguageCode): Promise<(string | null)[]> {
  if (home === "en-IN") return english;
  const known = passed(english);
  const explained = await translateLines(known, "en-IN", home);
  const back = await translateLines(explained, home, "en-IN");
  const checked = explained.map((line, index) => (sameMeaning(known[index], back[index]) ? line : null));
  return english.map((line) => (line === null ? null : checked.shift()!));
}

/** How the model must lay out its answer so that every line can be checked. */
function layoutRule(name: string): string {
  if (name === "English") return "Write each sentence on its own line, with its full stop or question mark. No numbering, no quotes, no emojis.";
  return `Write every sentence on its own line, as: the sentence in ${name} script | its exact meaning in English.
End every sentence with its full stop or question mark.
No numbering, no quotes, no emojis, and no English before the | sign.`;
}

/** Checked lines laid out the way the model writes them, for sending back to it as its side of a chat. */
export const asWritten = (lines: CheckedLine[], language: LanguageCode) =>
  lines.map(({ native, english }) => (language === "en-IN" ? native : `${native} | ${english}`)).join("\n");

/**
 * Checks what the chat model wrote. It says what each of its lines means, Mayura translates the line
 * without seeing that, and a line passes only if the two agree (see lib/checks.ts). Others are null.
 */
async function checkLines(answer: string, language: LanguageCode): Promise<(CheckedLine | null)[]> {
  const rows = splitLines(answer)
    .map((row) => row.replace(/^[\d.)#*\-\s]+/, "").split("|").map((part) => part.trim()))
    .filter(([native]) => /\p{L}/u.test(native))
    .map(([native, meaning = ""]) => ({ native: withEnding(native, meaning, language), meaning }))
    .slice(0, MAX_LINES);

  // Prompts ask for 8 words; a little over is still easy to read.
  const clean = rows.map((row) => row.native).filter((native) => isCleanLine(native, language, 12));
  const translations = await translateLines(clean, language, "en-IN");
  return rows.map(({ native, meaning }) => {
    const translated = translations[clean.indexOf(native)];
    if (translated === undefined || !isSuitableForChildren(translated)) return null;
    if (language === "en-IN") return { native, english: native };
    if (!isSuitableForChildren(meaning) || !sameMeaning(meaning, translated)) return null;
    // Both say the same; the chat model says it in better English.
    return { native, english: meaning[0].toUpperCase() + meaning.slice(1) };
  });
}

/** The model often leaves out the full stop or question mark; its English version still has it. */
function withEnding(native: string, meaning: string, language: LanguageCode): string {
  const ending = meaning.match(/[.?!]$/)?.[0];
  if (!ending || /\p{P}$/u.test(native)) return native;
  return native + (ending === "." && ["hi-IN", "bn-IN", "pa-IN", "od-IN"].includes(language) ? "।" : ending);
}

/**
 * Writes a very short story in the language being learnt, leaving out doubtful sentences. The title is
 * "" if it was in doubt. Returns null if no attempt kept at least four sentences.
 */
export async function writeStory(theme: string, language: LanguageCode) {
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

  for (let attempt = 0; attempt < ATTEMPTS; attempt++) {
    const answer = await ask(system, says("Please write the story."), 900, 0.7);
    const [title, ...sentences] = (await checkLines(answer, language)).slice(0, STORY_SENTENCES + 1);
    const lines = passed(sentences);
    if (lines.length >= 4) return { title: title?.native.replace(/[.।]$/u, "") ?? "", lines };
  }
  return null;
}

/** Mitthu's next line in a conversation, always ending with a question, or null if no reply passed. */
export async function replyAsBuddy(messages: BuddyMessage[], language: LanguageCode): Promise<CheckedLine[] | null> {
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

  for (let attempt = 0; attempt < ATTEMPTS; attempt++) {
    const lines = await checkLines(await ask(system, messages, 400, 0.6), language);
    const kept = passed(lines);
    // A reply still makes sense without a doubtful sentence, as long as two stay.
    if (kept.length > 0 && kept.length >= Math.min(lines.length, 2)) return kept;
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
    ask(system, says(lines.join("\n")), 1200, 0),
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
  const checked = passed(await checkLines(await ask(system, says(lines.join("\n")), 400, 0), language));
  const onPage = new Set(lines.flatMap((line) => line.match(/[\p{L}\p{M}\u200c\u200d]+/gu) ?? []));
  const words = checked.filter((line) => onPage.has(line.native));
  return [...new Map(words.map((word) => [word.native, word])).values()].slice(0, count);
}
