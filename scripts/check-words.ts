/**
 * Checks the fixed lesson words (src/content/lessonWords.ts) against Sarvam, by translating
 * them back into English. Run it after changing the list:
 *
 *   node --env-file=.env scripts/check-words.ts          every language, about a minute
 *   node --env-file=.env scripts/check-words.ts ta-IN    one language
 *
 * A mismatch is a word for a person to look at, not proof of a mistake: translators have
 * off days too, which is why the list is fixed in the first place. A topic is sent as one
 * list, because a lone word is often taken for a name: "फूल" comes back as "Phool".
 */
import { SarvamAIClient } from "sarvamai";
import { LESSON_WORDS } from "../src/content/lessonWords.ts";
import { TOPICS } from "../src/content/topics.ts";

/** Other English answers that mean the same thing. */
const SAME_MEANING: Record<string, string[]> = {
  Hello: ["greetings", "namaste", "salutations", "namaskar", "hi", "sat sri akal", "good day"],
  "Thank you": ["thanks", "gratitude"],
  "Let us play": ["lets play", "come lets play", "we will play", "well play", "shall we play"],
  "How are you?": ["how are you doing"],
  Grapes: ["grape"],
  "I am hungry": ["im hungry", "im feeling hungry"],
  "Good night": ["night"],
  Mother: ["mom", "mum", "mama", "mummy"],
  Father: ["dad", "daddy", "papa"],
  Sister: ["younger sister"],
  Brother: ["elder brother", "older brother", "big brother"],
  Grandmother: ["grandma", "granny", "maternal grandmother", "paternal grandmother"],
  Grandfather: ["grandpa", "paternal grandfather", "granddad"],
  Baby: ["child", "infant", "kid"],
  Sweet: ["sweets", "candy", "dessert", "confectionery"],
  Rice: ["cooked rice", "steamed rice"],
  Watermelon: ["watermelon fruit"],
  Mango: ["mango fruit", "ripe mango"],
  Rain: ["rainfall"],
  Mountain: ["hill"],
  "Purple colour": ["violet"],
};
const CALLS_AT_ONCE = 4;

function plain(text: string): string {
  return text
    .toLowerCase()
    .replace(/[’']/g, "")
    .replace(/[^a-z ]+/g, " ")
    .replace(/\bcolou?r(ed)?\b/g, "")
    .replace(/^\s*(the|a|an)\s/, "")
    .replace(/\s+/g, " ")
    .trim();
}

function sameMeaning(english: string, answer: string): boolean {
  const heard = plain(answer);
  const accepted = [english, ...(SAME_MEANING[english] ?? [])].map(plain);
  return accepted.some((word) => heard === word || heard === `${word}s`);
}

const sarvam = new SarvamAIClient({ apiSubscriptionKey: process.env.SARVAM_API_KEY });

async function toEnglish(text: string, language: string): Promise<string> {
  for (let attempt = 1; ; attempt++) {
    try {
      const response = await sarvam.text.translate({
        input: text,
        source_language_code: language as "hi-IN",
        target_language_code: "en-IN",
        model: "mayura:v1",
      });
      return response.translated_text;
    } catch (error) {
      if (attempt === 6) throw error;
      await new Promise((done) => setTimeout(done, attempt * 2000));
    }
  }
}

const only = process.argv[2]?.split(",");
const jobs = Object.entries(LESSON_WORDS)
  .filter(([language]) => !only || only.includes(language))
  .flatMap(([language, words]) =>
    TOPICS.map((topic) => ({
      language,
      pairs: topic.words.map((word) => ({ english: word.text, native: words[word.text] })),
    })),
  );
const total = jobs.length * TOPICS[0].words.length;
const mismatches: string[] = [];

async function work() {
  for (let job = jobs.shift(); job; job = jobs.shift()) {
    const { language, pairs } = job;
    const list = await toEnglish(pairs.map((pair) => pair.native).join("\n"), language);
    let answers = list.split("\n").filter((line) => line.trim());
    if (answers.length !== pairs.length) {
      answers = await Promise.all(pairs.map((pair) => toEnglish(pair.native, language)));
    }
    pairs.forEach(({ english, native }, index) => {
      if (!sameMeaning(english, answers[index])) {
        mismatches.push(`${language}  ${english}: ${native} → "${answers[index]}"`);
      }
    });
  }
}
await Promise.all(Array.from({ length: CALLS_AT_ONCE }, work));

console.log(`${total - mismatches.length} of ${total} words translate back to the same English word.`);
for (const line of mismatches.sort()) console.log(line);
