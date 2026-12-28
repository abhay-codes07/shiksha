import assert from "node:assert/strict";
import { test } from "node:test";

/** A browser's storage and its "another tab changed this" event, just enough for the store. */
const storage: Record<string, string> = {};
Object.defineProperties(storage, {
  getItem: { value: (key: string) => storage[key] ?? null },
  setItem: { value: (key: string, value: string) => { storage[key] = value; } },
  removeItem: { value: (key: string) => { delete storage[key]; } },
});
const tabListeners: ((event: { key: string | null }) => void)[] = [];
Object.assign(globalThis, {
  window: { localStorage: storage, addEventListener: (_: string, listener: (typeof tabListeners)[number]) => tabListeners.push(listener) },
});
const { eraseEverything, localStore } = await import("../src/lib/localStore.ts");

test("what is saved is written to the browser, and everyone watching is told", () => {
  const store = localStore("a", { stars: 0 });
  let told = 0;
  const stop = store.subscribe(() => told++);
  store.set({ stars: 3 });
  stop();
  store.set({ stars: 4 });
  assert.equal(storage["shiksha.a"], '{"stars":4}');
  assert.equal(told, 1);
  assert.equal(localStore("a", { stars: 0 }).read().stars, 4);
});

test("an older record keeps its values and gains new fields", () => {
  storage["shiksha.old"] = '{"stars":7}';
  assert.deepEqual(localStore("old", { stars: 0, completed: [] }).read(), { stars: 7, completed: [] });
});

test("records that may be empty come back as they were", () => {
  storage["shiksha.open"] = '{"card":2}';
  assert.deepEqual(localStore<{ card: number } | null>("open", null).read(), { card: 2 });
  storage["shiksha.list"] = "[1,2]";
  assert.deepEqual(localStore<number[]>("list", []).read(), [1, 2]);
});

test("a damaged record is treated as empty", () => {
  storage["shiksha.bad"] = "{oops";
  assert.deepEqual(localStore("bad", { stars: 0 }).read(), { stars: 0 });
});

test("a change made in another tab is picked up", () => {
  const store = localStore("tabs", { stars: 1 });
  assert.equal(store.read().stars, 1);
  storage["shiksha.tabs"] = '{"stars":9}';
  tabListeners.forEach((listener) => listener({ key: "shiksha.tabs" }));
  assert.equal(store.read().stars, 9);
});

test("erasing clears everything of ours and nothing else", () => {
  const store = localStore("gone", { stars: 0 });
  store.set({ stars: 5 });
  storage["shiksha.never-opened"] = "1";
  storage["another-app"] = "keep";
  eraseEverything();
  assert.equal(store.read().stars, 0);
  assert.deepEqual(Object.keys(storage), ["another-app"]);
});
