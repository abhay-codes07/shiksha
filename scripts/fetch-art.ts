/**
 * Downloads the 3D picture for every emoji used in the lessons, stories and screens into
 * public/art. Run it after adding a word: node scripts/fetch-art.ts
 *
 * Pictures: Microsoft Fluent Emoji (MIT), as packaged by @lobehub/fluent-emoji-3d.
 */
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { ALL_ART } from "../src/content/art.ts";
import { artFile } from "../src/lib/art.ts";

const SOURCE = "https://cdn.jsdelivr.net/npm/@lobehub/fluent-emoji-3d@1.1.0/assets";
const TARGET = "public/art";

mkdirSync(TARGET, { recursive: true });
const missing: string[] = [];

await Promise.all(
  ALL_ART.map(async (emoji) => {
    const file = artFile(emoji);
    if (existsSync(`${TARGET}/${file}`)) return;
    // Some pictures are filed with the "show as picture" mark (fe0f) and some without it.
    const names = [file, file.replace(".webp", "-fe0f.webp"), file.replace("-20e3", "-fe0f-20e3")];
    for (const name of names) {
      const response = await fetch(`${SOURCE}/${name}`);
      if (!response.ok) continue;
      writeFileSync(`${TARGET}/${file}`, Buffer.from(await response.arrayBuffer()));
      return;
    }
    missing.push(`${emoji} (${file})`);
  }),
);

console.log(`${ALL_ART.length - missing.length} of ${ALL_ART.length} pictures ready in ${TARGET}`);
if (missing.length > 0) {
  console.error("No picture found for:", missing.join(", "));
  process.exitCode = 1;
}
