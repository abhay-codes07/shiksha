/** The picture file for an emoji, e.g. "🐶" → "1f436.webp". Files live in public/art. */
export function artFile(emoji: string): string {
  const codes = Array.from(emoji, (character) => character.codePointAt(0)!.toString(16));
  // fe0f only means "draw this as a picture", so it is left out of file names.
  return `${codes.filter((code) => code !== "fe0f").join("-")}.webp`;
}
