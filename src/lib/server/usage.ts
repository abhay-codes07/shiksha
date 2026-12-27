/**
 * Keeps a public deployment from running up a large Sarvam bill. Requests are counted by how
 * many Sarvam calls they can make, against a limit per visitor and a daily limit for the site.
 */
import { createHmac } from "node:crypto";

/** A failure whose message is safe and friendly enough to show to a child. */
export class FriendlyError extends Error {
  readonly status: number;
  readonly retryAfterSeconds?: number;

  constructor(message: string, status = 400, retryAfterSeconds?: number) {
    super(message);
    this.status = status;
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

/** Generous, because a whole classroom can share one IP address. */
export const VISITOR_LIMIT = 500;
export const VISITOR_WINDOW_SECONDS = 10 * 60;
/** The most Sarvam calls the whole site may make in a day. Tune it to your Sarvam balance. */
export const SITE_LIMIT = 5000;
/** The site's day starts at midnight in India. */
const INDIA_OFFSET_SECONDS = 5.5 * 60 * 60;

type Counter = { key: string; limit: number; secondsLeft: number };

function counter(name: string, limit: number, windowSeconds: number, now: number): Counter {
  const window = Math.floor(now / windowSeconds);
  return { key: `shiksha:usage:${name}:${window}`, limit, secondsLeft: (window + 1) * windowSeconds - now };
}

/** Counts `cost` Sarvam calls for this visitor, or throws if they or the site have used too many. */
export async function spendUsage(headers: Headers, cost: number): Promise<void> {
  // Vercel sets these headers itself, so a visitor there cannot fake them. IP addresses are never
  // stored, only a keyed hash that expires with its counter.
  const forwarded = headers.get("x-vercel-forwarded-for") ?? headers.get("x-forwarded-for");
  const ip = forwarded?.split(",")[0].trim() || "unknown";
  const id = createHmac("sha256", process.env.SARVAM_API_KEY ?? "").update(ip).digest("hex").slice(0, 32);

  const now = Math.floor(Date.now() / 1000);
  const visitor = counter(`visitor:${id}`, VISITOR_LIMIT, VISITOR_WINDOW_SECONDS, now);
  const site = counter("site", SITE_LIMIT, 24 * 60 * 60, now + INDIA_OFFSET_SECONDS);

  const verdict = await spendInRedis(visitor, site, cost).catch((error) => {
    // Children can keep learning, still limited by the counts this server holds itself.
    console.error("Usage limits could not reach Redis; counting in memory.", error);
    return null;
  }) ?? spendInMemory(visitor, site, cost);
  if (verdict === "visitor") {
    throw new FriendlyError("Wow, you have been busy! Take a little break and come back in a few minutes.", 429, visitor.secondsLeft);
  }
  if (verdict === "site") throw new FriendlyError("Mitthu is resting now. Come back tomorrow!", 429, site.secondsLeft);
}

/** Checks and counts in one step, so requests arriving together cannot slip past a limit. */
const SPEND_SCRIPT = `
local cost = tonumber(ARGV[1])
if tonumber(redis.call("GET", KEYS[1]) or "0") + cost > tonumber(ARGV[2]) then return "visitor" end
if tonumber(redis.call("GET", KEYS[2]) or "0") + cost > tonumber(ARGV[4]) then return "site" end
redis.call("INCRBY", KEYS[1], cost)
redis.call("EXPIRE", KEYS[1], ARGV[3])
redis.call("INCRBY", KEYS[2], cost)
redis.call("EXPIRE", KEYS[2], ARGV[5])
return "ok"`;

/** Null when Redis is not set up. */
async function spendInRedis(visitor: Counter, site: Counter, cost: number): Promise<string | null> {
  // Vercel's Upstash integration uses the KV_ names; Upstash's own console uses the others.
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
  if (!url || !token) return null;

  const limits = [visitor.limit, visitor.secondsLeft, site.limit, site.secondsLeft];
  const response = await fetch(url, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(["EVAL", SPEND_SCRIPT, 2, visitor.key, site.key, cost, ...limits].map(String)),
    cache: "no-store",
    signal: AbortSignal.timeout(1500),
  });
  const { result, error } = await response.json();
  if (!["ok", "visitor", "site"].includes(result)) {
    throw new Error(error ?? `Unexpected Redis response (${response.status}).`);
  }
  return result;
}

const memory = new Map<string, { used: number; expiresAt: number }>();

/** Each server instance counts separately, so this is approximate. */
function spendInMemory(visitor: Counter, site: Counter, cost: number): string {
  const now = Date.now();
  for (const [key, entry] of memory) if (entry.expiresAt <= now) memory.delete(key);

  const used = ({ key }: Counter) => memory.get(key)?.used ?? 0;
  if (used(visitor) + cost > visitor.limit) return "visitor";
  if (used(site) + cost > site.limit) return "site";
  for (const counter of [visitor, site]) {
    memory.set(counter.key, { used: used(counter) + cost, expiresAt: now + counter.secondsLeft * 1000 });
  }
  return "ok";
}
