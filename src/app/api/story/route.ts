import { romanize } from "@/lib/romanize";
import { explainAtHome } from "@/lib/sarvam/text";
import { writeStory } from "@/lib/sarvam/tutor";
import { NotGoodEnoughError, requireLanguage, requireText, route } from "@/lib/server/http";
import type { Story } from "@/types";

/** Writing a story and checking it, sometimes twice, then explaining it in the home language. */
const SARVAM_CALLS = 5;
const MAX_THEME_LENGTH = 120;

/** POST /api/story { theme, language, homeLanguage } → Story */
export const POST = route(SARVAM_CALLS, async (request) => {
  const body = await request.json();
  const theme = requireText(body.theme, "theme", MAX_THEME_LENGTH);
  const language = requireLanguage(body.language, "language");
  const homeLanguage = requireLanguage(body.homeLanguage, "homeLanguage");

  const written = await writeStory(theme, language);
  if (!written) {
    throw new NotGoodEnoughError("Mitthu's story did not come out right this time. Please try again.");
  }
  const meanings = await explainAtHome(written.lines.map((line) => line.english), homeLanguage);

  const story: Story = {
    title: written.title,
    lines: written.lines.map(({ native }, index) => ({
      native,
      roman: romanize(native, language),
      meaning: meanings[index] ?? "",
    })),
  };
  return Response.json(story);
});
