import assert from "node:assert/strict";
import { test } from "node:test";
import { isCleanLine, isSuitableForChildren, sameMeaning } from "../src/lib/checks.ts";

test("two translations that say the same thing agree", () => {
  for (const [a, b] of [
    ["Elephant brought water", "The elephant brought water."],
    ["Grandma told me a story.", "Grandmother told me a story."],
    ["Friends in the jungle", "Friends of the forest."],
    ["He went to school happily.", "She went to school with happiness."],
    ["Everyone became happy", "All were happy."],
    ["The children are playing", "The child played"],
    ["Mina has two mangoes.", "Meena had 2 mangoes"],
    ["What is your favourite fruit?", "Which fruit do you like?"],
    ["What is your favourite game?", "What is your favorite sport?"],
    ["Did you learn something new today?", "Did you learn any new thing today?"],
    ["Father shares sweets in the lane.", "Father distributes sweets in the street."],
    ["Grandparents sing songs.", "Grandpa and grandma sing."],
    ["Namaste! I am Mitthu.", "Hello! I am Mithu"],
    ["The monkey doesn't sleep.", "The monkey did not sleep"],
  ]) {
    assert.ok(sameMeaning(a, b), `${a} / ${b}`);
  }
});

test("translations that say different things do not agree", () => {
  for (const [a, b] of [
    // All seen from Sarvam's models while building this.
    ["The fox gave shade.", "The fox gave a sly smile."],
    ["The monkey gave fruit.", "The monkey ate the fruit."],
    ["The dog gave shade to the baby.", "Gave shade to the dog calf"],
    ["Raju is a brave child.", "Raju Bahadur is a child."],
    ["The trees are green.", "The trees are in good condition."],
    ["White colour", "Fair colour"],
    ["They make paper boats.", "They make paper airplanes."],
    ["What did you play today?", "What did you eat today"],
    ["The crocodile swims.", "The crocodile makes the fish swim."],
    // And the kinds of mistake that matter most.
    ["The monkey has two bananas.", "The monkey has three bananas."],
    ["The dog is hungry.", "The dog is not hungry."],
    ["The elephant helped the monkey.", "The monkey helped the elephant."],
    ["Dog", "Cat"],
    ["The cow drinks milk.", ""],
  ]) {
    assert.ok(!sameMeaning(a, b), `${a} / ${b}`);
  }
});

test("a line must be in its own script and must not run on or go in circles", () => {
  assert.ok(isCleanLine("हाथी पानी लाता है।", "hi-IN", 8));
  assert.ok(isCleanLine("The dog runs fast.", "en-IN", 8));
  assert.ok(!isCleanLine("हाथी water लाता है।", "hi-IN", 8), "English word");
  assert.ok(!isCleanLine("ஆனை வந்தது", "kn-IN", 8), "Tamil in a Kannada story");
  assert.ok(!isCleanLine("एक दो तीन चार पाँच", "hi-IN", 4), "too long");
  assert.ok(!isCleanLine("हाथी हाथी हाथी", "hi-IN", 8), "stuck");
  assert.ok(!isCleanLine("आम खा आम खा आम खा आम खा", "hi-IN", 12), "going in circles");
  assert.ok(!isCleanLine("...", "hi-IN", 8), "no words");
});

test("unsuitable words are caught whole, without catching innocent ones", () => {
  assert.ok(!isSuitableForChildren("The tiger killed the deer."));
  assert.ok(!isSuitableForChildren("He had a gun."));
  assert.ok(isSuitableForChildren("The hen began to skill up; the diet was warm in hello land."));
});
