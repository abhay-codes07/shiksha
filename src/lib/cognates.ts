import { consonantSkeleton, isLatin, soundDistance, soundUnits, tokenize } from "./sounds.ts";

/** Up to this share of the sounds may differ. Looser than this, words start to match by chance. */
const ALIKE = 0.25;
/** A match between shorter words proves little. */
const FEWEST_SOUNDS = 3;

/** Does a new word sound like the child's own word for the same thing? "হাতি" and "हाथी", "மீன்" and "മീൻ". */
export function soundsAlike(native: string, meaning: string): boolean {
  // English spelling says little about vowels, so against English every consonant must match: "ब्रेड" and "bread".
  if (tokenize(native).some(isLatin) !== tokenize(meaning).some(isLatin)) {
    const [a, b] = [native, meaning].map((text) => consonantSkeleton(tokenize(text).join("")));
    return a.length >= FEWEST_SOUNDS && a === b;
  }
  const [a, b] = [native, meaning].map((text) => tokenize(text).flatMap(soundUnits));
  const longest = Math.max(a.length, b.length);
  return Math.min(a.length, b.length) >= FEWEST_SOUNDS && soundDistance(a, b) / longest <= ALIKE;
}
