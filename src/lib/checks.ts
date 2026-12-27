/**
 * The rules every AI-written or AI-translated line must pass before a child sees it.
 *
 * Models sometimes make things up, so no single answer is trusted. Each line's meaning is worked
 * out twice, by two different models, and `sameMeaning` decides whether the two agree. There is
 * no AI in this file: the same text always gets the same verdict.
 *
 * What the rules cannot see: a mistake both models make in the same way, and clumsy grammar.
 */
import type { LanguageCode } from "./languages.ts";
import { consonantSkeleton, soundDistance, soundUnits } from "./scoring/sounds.ts";

const SCRIPTS: Record<LanguageCode, RegExp> = {
  "en-IN": /\p{Script=Latin}/u,
  "hi-IN": /\p{Script=Devanagari}/u,
  "mr-IN": /\p{Script=Devanagari}/u,
  "bn-IN": /\p{Script=Bengali}/u,
  "ta-IN": /\p{Script=Tamil}/u,
  "te-IN": /\p{Script=Telugu}/u,
  "kn-IN": /\p{Script=Kannada}/u,
  "ml-IN": /\p{Script=Malayalam}/u,
  "gu-IN": /\p{Script=Gujarati}/u,
  "pa-IN": /\p{Script=Gurmukhi}/u,
  "od-IN": /\p{Script=Oriya}/u,
};

/** The share of a text's letters that belong to a language's script, from 0 to 1. */
export function scriptShare(text: string, language: LanguageCode): number {
  const letters = text.match(/\p{L}/gu) ?? [];
  if (letters.length === 0) return 0;
  return letters.filter((letter) => SCRIPTS[language].test(letter)).length / letters.length;
}

/** A model stuck in a loop says the same word three times running, or fills a line with it. */
const MAX_REPEATS_IN_A_ROW = 2;
const LOOP_MIN_WORDS = 6;

/** Is this line written properly: only the right script, not too long, not going in circles? */
export function isCleanLine(line: string, language: LanguageCode, maxWords: number): boolean {
  const words = line.toLowerCase().match(/[\p{L}\p{M}\p{N}'’]+/gu) ?? [];
  if (words.length === 0 || words.length > maxWords) return false;
  if (scriptShare(line, language) < 1) return false;
  if (/[|*#_<>{}[\]\\]/.test(line)) return false;

  let run = 1;
  for (let index = 1; index < words.length; index++) {
    run = words[index] === words[index - 1] ? run + 1 : 1;
    if (run > MAX_REPEATS_IN_A_ROW) return false;
  }
  return words.length < LOOP_MIN_WORDS || new Set(words).size > words.length / 2;
}

/** Whole English words that have no place in front of a five-year-old. */
const UNSUITABLE = new RegExp(
  "\\b(" +
    [
      "kill\\w*", "murder\\w*", "dead", "death", "die[ds]?", "dying", "blood\\w*", "corpse", "suicide",
      "guns?", "knife", "knives", "swords?", "bombs?", "bullets?", "weapons?", "shot", "shoot\\w*", "stab\\w*",
      "wars?", "terror\\w*", "tortur\\w*", "devils?", "demons?", "ghosts?", "hell", "damn", "curse\\w*",
      "sex\\w*", "naked", "nude", "kiss\\w*", "rape\\w*", "breasts?", "alcohol\\w*", "beers?", "wine", "whisky",
      "liquor", "drunk\\w*", "drugs?", "cigarettes?", "smoking", "tobacco", "gambl\\w*",
      "idiots?", "stupid", "fools?", "ugly", "hate[ds]?", "slaves?", "hunt\\w*", "kidnap\\w*", "abus\\w*",
    ].join("|") +
    ")\\b",
  "i",
);

export function isSuitableForChildren(english: string): boolean {
  return !UNSUITABLE.test(english);
}

/** Words that carry no meaning of their own here, including he/she, which most of our languages do not mark. */
const FILLER = new Set(
  (
    "a an the this that these those there here it its he him his she her hers they them their i me my mine we us our " +
    "you your and so then thus how is am are was were be been being become became becoming get gets got do does did " +
    "has have had having will would shall can could may to of in on at by for from with into onto near up very really " +
    "quite too much many lot lots some any also just as own indeed one s something anything thing things else more " +
    "feel feels feeling felt right"
  ).split(" "),
);

const NUMBERS =
  "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty".split(" ");
const NEGATIVES = new Set(["not", "no", "never", "none", "nothing", "nobody", "cannot", "without"]);

/** Words two translators use for the same thing. The first of each group stands for all of it. */
const SAME_WORD_GROUPS = [
  "forest jungle wood woods", "happy glad joy joyful joyous delight delighted happiness cheerful pleased rejoice",
  "big large huge giant", "small little tiny", "grandmother grandma granny", "grandfather grandpa granddad",
  "mother mom mum mummy mama", "father dad daddy papa", "child kid", "baby infant", "friend buddy pal",
  "house home", "way path road route", "good nice great fine", "beautiful pretty lovely",
  "tasty delicious yummy", "food meal", "sweet candy dessert", "brave courageous bold", "everyone everybody all",
  "say tell speak talk said told spoke", "see look watch saw seen meet met", "laugh smile giggle", "fun funny interesting enjoyable enjoy",
  "like love favourite favorite liked", "what which", "start begin began begun", "smart clever intelligent", "yard courtyard", "hill mountain",
  "colour color colourful colorful", "quick fast quickly", "shout yell", "school classroom", "teacher sir", "study learn read",
  "rest relax", "carry take took taken", "bring brought", "rain rainy rainfall rainwater monsoon", "clothes clothing dress", "ripe riped",
  "night nighttime", "morning dawn", "teach taught", "thank thanks", "lane street alley", "hard forceful forcefully strongly", "share distribute", "lamp diya",
  "diwali deepavali", "ground field", "make made cook bake prepare", "release leave left drop", "catch caught hold held",
  "scatter spread", "float sail", "outside out", "laddoo laddu ladoo", "cracker firecracker", "hello hi greeting greetings namaste namaskar vanakkam", "tale story",
];
const IRREGULAR =
  "go went gone;give gave given;eat ate eaten;drink drank;come came;run ran;sleep slept asleep;sing sang sung song;" +
  "fly flew flown;find found;think thought;know knew known;fall fell fallen;sit sat;stand stood;keep kept;" +
  "swim swam;write wrote written;buy bought;grow grew grown;hear heard;lose lost;" +
  "wake woke woken;break broke broken;hide hid hidden;live life;child children;mouse mice;leaf leaves;man men;" +
  "woman women;foot feet;tooth teeth;show shown;help helpful;feed fed;build built;send sent;win won;play game";

/** Every form of a word → the one that stands for it. */
const CANONICAL = new Map<string, string>();
for (const group of [...SAME_WORD_GROUPS, ...IRREGULAR.split(";")]) {
  const forms = group.split(" ");
  const chosen = forms.map((form) => CANONICAL.get(form)).find(Boolean) ?? forms[0];
  for (const form of forms) if (!CANONICAL.has(form)) CANONICAL.set(form, chosen);
}

/** "monkeys" → "monkey", "helped" → "help", "nicely" → "good". */
function canonical(word: string): string {
  const known = (form: string) => CANONICAL.get(form);
  const direct = known(word);
  if (direct) return direct;
  for (const [ending, replacement] of [["ies", "y"], ["ied", "y"], ["ily", "y"], ["ing", ""], ["ed", ""], ["es", ""], ["ly", ""], ["s", ""]]) {
    if (!word.endsWith(ending) || word.length - ending.length < 2) continue;
    let stem = word.slice(0, -ending.length) + replacement;
    if (/([^aeiouls])\1$/.test(stem)) stem = stem.slice(0, -1);
    return known(stem) ?? known(`${stem}e`) ?? stem.replace(/e$/, "");
  }
  return word.replace(/e$/, "");
}

type Meaning = {
  /** Content words in order. `name` is the original spelling if it might be a name. */
  words: { key: string; name: string | null }[];
  numbers: string;
  negatives: number;
};

function meaningOf(english: string): Meaning {
  const tokens =
    english
      .replace(/n[’']t\b/gi, " not")
      .replace(/\bgrandparents?\b/gi, "grandfather grandmother")
      .replace(/\bparents?\b/gi, "mother father")
      .match(/[A-Za-z]+|\d+/g) ?? [];
  const words: Meaning["words"] = [];
  const numbers: number[] = [];
  let negatives = 0;

  for (const token of tokens) {
    const word = token.toLowerCase();
    const number = /^\d/.test(word) ? Number(word) : NUMBERS.indexOf(word);
    // "One" is also "a" in most of these languages, so it is never proof of anything.
    if (number >= 0 && number !== 1) numbers.push(number);
    else if (NEGATIVES.has(word)) negatives++;
    else if (number !== 1 && !FILLER.has(word)) {
      words.push({ key: canonical(word), name: /^[A-Z]/.test(token) ? word : null });
    }
  }
  return { words, numbers: numbers.sort((a, b) => a - b).join(), negatives };
}

/** "Mina" and "Meena": two spellings of one name. */
const SAME_NAME = 1.1;

function sameWord(a: Meaning["words"][number], b: Meaning["words"][number]): boolean {
  if (a.key === b.key) return true;
  if (!a.name || !b.name) return false;
  return (
    consonantSkeleton(a.name) === consonantSkeleton(b.name) &&
    soundDistance(soundUnits(a.name), soundUnits(b.name)) <= SAME_NAME
  );
}

/** Who a sentence can be about. If two of them swap places, the sentence says something else. */
const BEINGS = new Set(
  (
    "dog cat cow elephant lion monkey fish peacock tiger bear rabbit bird parrot crow deer fox wolf snake mouse horse " +
    "goat sheep duck ant butterfly crocodile spider squirrel frog turtle tortoise bee camel leopard buffalo hen pigeon " +
    "sparrow owl puppy kitten calf cub mother father sister brother grandmother grandfather baby " +
    "child friend teacher boy girl uncle aunt king queen farmer"
  )
    .split(" ")
    .map(canonical),
);

/** One extra detail ("on the tree") is allowed when at least this many words do agree. */
const MIN_AGREEING_FOR_EXTRA = 2;

/**
 * Do two English sentences say the same thing? Small words, tense and he/she are ignored.
 * Every other word must have its partner, except that one side may add a single detail. If each
 * side has a word the other lacks ("gave fruit" / "ate fruit"), they disagree.
 */
export function sameMeaning(first: string, second: string): boolean {
  const a = meaningOf(first);
  const b = meaningOf(second);
  if (a.numbers !== b.numbers || a.negatives !== b.negatives) return false;

  const onlyInA = a.words.filter((word) => !b.words.some((other) => sameWord(word, other)));
  const onlyInB = b.words.filter((word) => !a.words.some((other) => sameWord(word, other)));
  if (onlyInA.length > 0 && onlyInB.length > 0) return false;

  const extra = onlyInA.length + onlyInB.length;
  const agreeing = new Set(a.words.map((word) => word.key)).size - onlyInA.length;
  if (extra > 1 || (extra === 1 && agreeing < MIN_AGREEING_FOR_EXTRA)) return false;
  // Someone who is only in one of them is not a detail.
  if ([...onlyInA, ...onlyInB].some((word) => BEINGS.has(word.key))) return false;
  // Nothing but small words: "It is him." They must then match exactly.
  if (a.words.length === 0 && b.words.length === 0 && !a.numbers) return plain(first) === plain(second);

  const beings = (meaning: Meaning) => [
    ...new Set(meaning.words.map((word) => word.key).filter((key) => BEINGS.has(key))),
  ];
  const [inA, inB] = [beings(a), beings(b)];
  const shared = (list: string[], other: string[]) => list.filter((key) => other.includes(key)).join();
  return shared(inA, inB) === shared(inB, inA);
}

function plain(text: string): string {
  return text.toLowerCase().replace(/[^a-z]+/g, " ").trim();
}
