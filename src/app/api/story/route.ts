import { romanize } from "@/lib/romanize";
import { explainAtHome, writeStory } from "@/lib/sarvam/tutor";
import { FriendlyError, requireLanguage, requireText, route } from "@/lib/server/http";
import type { Story } from "@/types";

/** POST /api/story { theme, language, homeLanguage } → Story. Costs writing, checking and explaining it. */
export const POST = route(5, async (request) => {
  const body = await request.json();
  const theme = requireText(body.theme, "theme", 120);
  const language = requireLanguage(body.language, "language");
  const home = requireLanguage(body.homeLanguage, "homeLanguage");

  const written = await writeStory(theme, language);
  if (!written) throw new FriendlyError("Mitthu's story did not come out right this time. Please try again.", 502);
  const meanings = await explainAtHome(written.lines.map((line) => line.english), home);
  const lines = written.lines.map(({ native }, index) => ({
    native, roman: romanize(native, language), meaning: meanings[index] ?? "",
  }));
  return Response.json({ title: written.title, lines } satisfies Story);
});
