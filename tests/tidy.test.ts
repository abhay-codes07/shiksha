import assert from "node:assert/strict";
import { test } from "node:test";
import { tidyTranslation } from "../src/lib/tidy.ts";

test("dots left by a skipped word become one full stop", () => {
  assert.equal(tidyTranslation("I love dogs .... Do you have a dog?"), "I love dogs. Do you have a dog?");
  assert.equal(tidyTranslation("I love dogs....."), "I love dogs.");
  assert.equal(tidyTranslation("I love dogs. ... Do you?"), "I love dogs. Do you?");
});

test("ordinary writing is left alone", () => {
  for (const text of ["Wait... what?", "Hello.", "मुझे कुत्ते पसंद हैं।"]) {
    assert.equal(tidyTranslation(text), text);
  }
});
