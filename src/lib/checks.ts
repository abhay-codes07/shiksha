/**
 * The rules every AI-written or AI-translated line must pass before a child sees it. Two models work
 * out each line's meaning, and `sameMeaning` decides whether they agree. There is no AI in this file.
 * It cannot see a mistake both models make in the same way, or clumsy grammar.
 */
import type { LanguageCode } from "./languages.ts";
import { consonantSkeleton, soundDistance, soundUnits } from "./sounds.ts";

const SCRIPTS: Record<LanguageCode, string> = {
  "en-IN": "Latin", "hi-IN": "Devanagari", "mr-IN": "Devanagari", "bn-IN": "Bengali", "ta-IN": "Tamil", "te-IN": "Telugu",
  "kn-IN": "Kannada", "ml-IN": "Malayalam", "gu-IN": "Gujarati", "pa-IN": "Gurmukhi", "od-IN": "Oriya",
};
const list = (words: string) => words.trim().split(/\s+/);

/** The share of a text's letters that belong to a language's script, from 0 to 1. */
export function scriptShare(text: string, language: LanguageCode): number {
  const letters = text.match(/\p{L}/gu) ?? [];
  const script = new RegExp(`\\p{Script=${SCRIPTS[language]}}`, "u");
  return letters.filter((letter) => script.test(letter)).length / (letters.length || 1);
}

/** Is this line written properly: only the right script, not too long, not going in circles? */
export function isCleanLine(line: string, language: LanguageCode, maxWords: number): boolean {
  const words = line.toLowerCase().match(/[\p{L}\p{M}\p{N}'’]+/gu) ?? [];
  if (words.length === 0 || words.length > maxWords) return false;
  if (scriptShare(line, language) < 1 || /[|*#_<>{}[\]\\]/.test(line)) return false;
  // A model stuck in a loop says one word three times running, or fills a line with it.
  if (words.some((word, index) => index > 1 && word === words[index - 1] && word === words[index - 2])) return false;
  return words.length < 6 || new Set(words).size > words.length / 2;
}

/** Whole English words that have no place in front of a five-year-old. */
const UNSUITABLE = list(String.raw`
  kill\w* murder\w* dead death die[ds]? dying blood\w* corpse suicide guns? knife knives swords? bombs?
  bullets? weapons? shot shoot\w* stab\w* wars? terror\w* tortur\w* devils? demons? ghosts? hell damn
  curse\w* sex\w* naked nude kiss\w* rape\w* breasts? alcohol\w* beers? wine whisky liquor drunk\w* drugs?
  cigarettes? smoking tobacco gambl\w* idiots? stupid fools? ugly hate[ds]? slaves? hunt\w* kidnap\w*
  abus\w*`);
const UNSUITABLE_WORD = new RegExp(`\\b(${UNSUITABLE.join("|")})\\b`, "i");

export const isSuitableForChildren = (english: string) => !UNSUITABLE_WORD.test(english);

/** Words that carry no meaning of their own here, including he/she, which most of our languages do not mark. */
const FILLER = new Set(list(`
  a an the this that these those there here it its he him his she her hers they them their i me my mine we
  us our you your and so then thus how is am are was were be been being become became becoming get gets
  got do does did has have had having will would shall can could may to of in on at by for from with into
  onto near up very really quite too much many lot lots some any also just as own indeed one s something
  anything thing things else more feel feels feeling felt right`));
const NUMBERS = list(`
  zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen
  seventeen eighteen nineteen twenty`);
const NEGATIVES = new Set(list("not no never none nothing nobody cannot without"));

/** Words two translators use for the same thing, then forms of one word. The first stands for the rest. */
const SAME_WORDS = `
  forest jungle wood woods; happy glad joy joyful joyous delight delighted happiness cheerful pleased rejoice;
  big large huge giant; small little tiny; grandmother grandma granny; grandfather grandpa granddad;
  mother mom mum mummy mama; father dad daddy papa; child kid; baby infant; friend buddy pal; house home;
  way path road route; good nice great fine; beautiful pretty lovely; tasty delicious yummy; food meal;
  sweet candy dessert; brave courageous bold; everyone everybody all; say tell speak talk said told spoke;
  see look watch saw seen meet met; laugh smile giggle; fun funny interesting enjoyable enjoy;
  like love favourite favorite liked; what which; start begin began begun; smart clever intelligent;
  yard courtyard; hill mountain; colour color colourful colorful; quick fast quickly; shout yell;
  school classroom; teacher sir; study learn read; rest relax; carry take took taken; bring brought;
  rain rainy rainfall rainwater monsoon; clothes clothing dress; ripe riped; night nighttime; morning dawn;
  teach taught; thank thanks; lane street alley; hard forceful forcefully strongly; share distribute;
  lamp diya; diwali deepavali; ground field; make made cook bake prepare; release leave left drop;
  catch caught hold held; scatter spread; float sail; outside out; laddoo laddu ladoo; cracker firecracker;
  hello hi greeting greetings namaste namaskar vanakkam; tale story; go went gone; give gave given;
  eat ate eaten; drink drank; come came; run ran; sleep slept asleep; sing sang sung song; fly flew flown;
  find found; think thought; know knew known; fall fell fallen; sit sat; stand stood; keep kept; swim swam;
  write wrote written; buy bought; grow grew grown; hear heard; lose lost; wake woke woken;
  break broke broken; hide hid hidden; live life; child children; mouse mice; leaf leaves; man men;
  woman women; foot feet; tooth teeth; show shown; help helpful; feed fed; build built; send sent; win won;
  play game sport`;
const CANONICAL = new Map<string, string>();
for (const group of SAME_WORDS.split(";")) {
  const forms = list(group);
  const chosen = forms.map((form) => CANONICAL.get(form)).find(Boolean) ?? forms[0];
  for (const form of forms) if (!CANONICAL.has(form)) CANONICAL.set(form, chosen);
}

const ENDINGS = [["ies", "y"], ["ied", "y"], ["ily", "y"], ["ing", ""], ["ed", ""], ["es", ""], ["ly", ""], ["s", ""]];

/** "monkeys" → "monkey", "helped" → "help", "nicely" → "good". */
function canonical(word: string): string {
  const known = CANONICAL.get(word);
  if (known) return known;
  const ending = ENDINGS.find(([end]) => word.endsWith(end) && word.length - end.length >= 2);
  if (!ending) return word.replace(/e$/, "");
  const stem = (word.slice(0, -ending[0].length) + ending[1]).replace(/([^aeiouls])\1$/, "$1");
  return CANONICAL.get(stem) ?? CANONICAL.get(`${stem}e`) ?? stem.replace(/e$/, "");
}

/** `name` is the original spelling if the word might be a name. */
type MeaningWord = { key: string; name: string | null };

function meaningOf(english: string) {
  const text = english
    .replace(/n[’']t\b/gi, " not")
    .replace(/\bgrandparents?\b/gi, "grandfather grandmother")
    .replace(/\bparents?\b/gi, "mother father");
  const words: MeaningWord[] = [];
  const numbers: number[] = [];
  let negatives = 0;

  for (const token of text.match(/[A-Za-z]+|\d+/g) ?? []) {
    const word = token.toLowerCase();
    const number = /^\d/.test(word) ? Number(word) : NUMBERS.indexOf(word);
    // "One" is also "a" in most of these languages, so it is never proof of anything.
    if (number === 1) continue;
    if (number >= 0) numbers.push(number);
    else if (NEGATIVES.has(word)) negatives++;
    else if (!FILLER.has(word)) words.push({ key: canonical(word), name: /^[A-Z]/.test(token) ? word : null });
  }
  return { words, negatives, numbers: numbers.sort((a, b) => a - b).join() };
}

/** The same word, or two spellings of one name: "Mina" and "Meena". */
function sameWord(a: MeaningWord, b: MeaningWord): boolean {
  if (a.key === b.key) return true;
  if (!a.name || !b.name || consonantSkeleton(a.name) !== consonantSkeleton(b.name)) return false;
  return soundDistance(soundUnits(a.name), soundUnits(b.name)) <= 1.1;
}

/** Who a sentence can be about. If two of them swap places, the sentence says something else. */
const BEINGS = new Set(list(`
  dog cat cow elephant lion monkey fish peacock tiger bear rabbit bird parrot crow deer fox wolf snake
  mouse horse goat sheep duck ant butterfly crocodile spider squirrel frog turtle tortoise bee camel
  leopard buffalo hen pigeon sparrow owl puppy kitten calf cub mother father sister brother grandmother
  grandfather baby child friend teacher boy girl uncle aunt king queen farmer`).map(canonical));

/**
 * Do two English sentences say the same thing? Small words, tense and he/she are ignored. Every other
 * word must have its partner, except that one side may add a single detail ("on the tree").
 */
export function sameMeaning(first: string, second: string): boolean {
  const a = meaningOf(first);
  const b = meaningOf(second);
  if (a.numbers !== b.numbers || a.negatives !== b.negatives) return false;
  // Nothing but small words: "It is him." They must then match exactly.
  if (a.words.length + b.words.length === 0 && !a.numbers) return plain(first) === plain(second);

  const missing = (from: MeaningWord[], other: MeaningWord[]) => from.filter((word) => !other.some((one) => sameWord(word, one)));
  const onlyInA = missing(a.words, b.words);
  const onlyInB = missing(b.words, a.words);
  const extra = [...onlyInA, ...onlyInB];
  // Each side has something the other lacks ("gave fruit" / "ate fruit"), or one says much more.
  if ((onlyInA.length > 0 && onlyInB.length > 0) || extra.length > 1) return false;
  const agreeing = new Set(a.words.map((word) => word.key)).size - onlyInA.length;
  // A detail needs two words that do agree, and someone new is not a detail.
  if (extra.length === 1 && (agreeing < 2 || BEINGS.has(extra[0].key))) return false;

  const beings = (from: MeaningWord[], other: MeaningWord[]) =>
    [...new Set(from.map((word) => word.key))].filter((key) => BEINGS.has(key) && other.some((word) => word.key === key)).join();
  return beings(a.words, b.words) === beings(b.words, a.words);
}

const plain = (text: string) => text.toLowerCase().replace(/[^a-z]+/g, " ").trim();
