import { STORY_THEMES } from "./storyThemes.ts";
import { TOPICS } from "./topics.ts";

/** The animals a child can pick to stand for them. */
export const AVATARS = ["🦁", "🐯", "🐘", "🦚", "🐵", "🦊", "🐼", "🦄"];

/** Rewards and messages drawn by the screens themselves. */
const SCREEN_ART = ["⭐", "📖", "🌱", "🚀", "🏆", "🎤", "🔤", "🦜", "🙈", "🧭", "📷"];

/** Every picture the app can show. Each needs a file in public/art (scripts/fetch-art.ts). */
export const ALL_ART: string[] = [
  ...new Set([
    ...TOPICS.flatMap((topic) => [topic.emoji, ...topic.words.map((word) => word.emoji)]),
    ...STORY_THEMES.map((theme) => theme.emoji),
    ...AVATARS,
    ...SCREEN_ART,
  ]),
];
