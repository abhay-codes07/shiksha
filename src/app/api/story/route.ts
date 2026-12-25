import { inBatches, requireLanguage, requireText, route } from "@/lib/server/http";
import { explainLine, translateText } from "@/lib/sarvam/text";
import { writeStory } from "@/lib/sarvam/tutor";
import type { Story } from "@/types";

/** One chat call, then a reading and a translation for each of five lines. */
const SARVAM_CALLS = 11;
const MAX_THEME_LENGTH = 120;
const LINES_AT_ONCE = 3;

/** POST /api/story { theme, language, homeLanguage } → Story */
export const POST = route(SARVAM_CALLS, async (request) => {
  const body = await request.json();
  const theme = requireText(body.theme, "theme", MAX_THEME_LENGTH);
  const language = requireLanguage(body.language, "language");
  const homeLanguage = requireLanguage(body.homeLanguage, "homeLanguage");

  // Sarvam's chat model writes the story; Mayura then explains each line.
  const { title, sentences } = await writeStory(theme, language);
  if (sentences.length === 0) throw new Error("The story came back empty.");

  const lines = await inBatches(sentences, LINES_AT_ONCE, (sentence) =>
    explainLine(sentence, language, homeLanguage),
  );

  const story: Story = { title: title || (await translateText("A story", "en-IN", language)), lines };
  return Response.json(story);
});
