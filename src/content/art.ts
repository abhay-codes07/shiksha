import { SPEAKING_LEVELS } from "./speakingLevels.ts";
import { STORY_THEMES } from "./storyThemes.ts";
import { TOPICS } from "./topics.ts";

/** The animals a child can pick to stand for them. */
export const AVATARS = ["🦁", "🐯", "🐘", "🦚", "🐵", "🦊", "🐼", "🦄"];

/** Every picture the app can show; a test checks that each has a file. */
export const ALL_ART = [
  ...new Set([
    ...TOPICS.flatMap((topic) => [topic.emoji, ...topic.words.map((word) => word.emoji)]),
    ...SPEAKING_LEVELS.flatMap((level) => [level.emoji, ...level.words.map((word) => word.emoji)]),
    ...STORY_THEMES.map((theme) => theme.emoji),
    ...AVATARS,
    ..."⭐ 📖 🌱 🚀 🏆 🎤 🔤 🦜 🙈 🧭 📷".split(" "),
  ]),
];

/** The picture file in public/art for an emoji: "🐶" → "1f436.webp". (fe0f only means "draw as a picture".) */
export function artFile(emoji: string): string {
  const codes = Array.from(emoji, (character) => character.codePointAt(0)!.toString(16));
  return `${codes.filter((code) => code !== "fe0f").join("-")}.webp`;
}
