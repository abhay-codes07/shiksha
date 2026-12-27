import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import { FriendlyError, SITE_LIMIT, spendUsage, VISITOR_LIMIT, VISITOR_WINDOW_SECONDS } from "../src/lib/server/usage.ts";

for (const name of ["UPSTASH_REDIS_REST_URL", "UPSTASH_REDIS_REST_TOKEN", "KV_REST_API_URL", "KV_REST_API_TOKEN"]) {
  delete process.env[name];
}

const from = (ip: string) => new Headers({ "x-forwarded-for": ip });
const isLimit = (pattern: RegExp) => (error: unknown) =>
  error instanceof FriendlyError && pattern.test(error.message) && error.status === 429 && error.retryAfterSeconds! > 0;

// Every test gets its own day, so counts never carry over. 18:30 UTC is midnight in India.
let midnight = Date.parse("2026-12-26T18:30:00Z");
beforeEach((context) => {
  midnight += 24 * 60 * 60 * 1000;
  (context as import("node:test").TestContext).mock.timers.enable({ apis: ["Date"], now: midnight });
});

test("a visitor is stopped at their limit without affecting others", async () => {
  await spendUsage(from("1.1.1.1"), VISITOR_LIMIT);
  await assert.rejects(spendUsage(from("1.1.1.1"), 1), isLimit(/little break/));
  await spendUsage(from("2.2.2.2"), 1);
});

test("a visitor can play again in the next window", async (context) => {
  await spendUsage(from("1.1.1.1"), VISITOR_LIMIT);
  context.mock.timers.setTime(midnight + VISITOR_WINDOW_SECONDS * 1000);
  await spendUsage(from("1.1.1.1"), 1);
});

test("the whole site stops at its daily limit and opens again at midnight in India", async (context) => {
  for (let visitor = 0; visitor < SITE_LIMIT / VISITOR_LIMIT; visitor++) {
    await spendUsage(from(`10.0.0.${visitor}`), VISITOR_LIMIT);
  }
  await assert.rejects(spendUsage(from("3.3.3.3"), 1), isLimit(/tomorrow/));
  context.mock.timers.setTime(midnight + 24 * 60 * 60 * 1000);
  await spendUsage(from("3.3.3.3"), 1);
});

test("refused requests do not use up the site's day", async () => {
  await spendUsage(from("1.1.1.1"), VISITOR_LIMIT);
  for (let attempt = 0; attempt < SITE_LIMIT; attempt++) {
    await assert.rejects(spendUsage(from("1.1.1.1"), 1));
  }
  await spendUsage(from("2.2.2.2"), 1);
});
