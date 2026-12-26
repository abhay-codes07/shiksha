import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";
import { ALL_ART } from "../src/content/art.ts";
import { artFile } from "../src/lib/art.ts";

test("every picture in the lessons has a file", () => {
  const missing = ALL_ART.filter((emoji) => !existsSync(`public/art/${artFile(emoji)}`));
  assert.deepEqual(missing, []);
});
