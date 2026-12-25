/**
 * Keeps a public deployment from running up a large Sarvam bill. Requests are counted by how
 * many Sarvam calls they can make, against a limit per visitor and a daily limit for the site.
 */
import { createHmac } from "node:crypto";

/** Generous, because a whole classroom can share one IP address. */
export const VISITOR_LIMIT = 500;
export const VISITOR_WINDOW_SECONDS = 10 * 60;
/** The most Sarvam calls the whole site may make in a day. Tune it to your Sarvam balance. */
export const SITE_LIMIT = 5000;
const DAY_SECONDS = 24 * 60 * 60;
/** The site's day starts at midnight in India. */
const INDIA_OFFSET_SECONDS = 5.5 * 60 * 60;

const REDIS_TIMEOUT_MS = 1500;

type Counter = { key: string; limit: number; secondsLeft: number };
type Verdict = "ok" | "visitor" | "site";

export class UsageLimitError extends Error {
  readonly retryAfterSeconds: number;

  constructor(message: string, retryAfterSeconds: number) {
    super(message);
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

/** Counts `cost` Sarvam calls for this visitor, or throws if they or the site have used too many. */
export async function spendUsage(headers: Headers, cost: number): Promise<void> {
  const visitorId = hashVisitor(clientIp(headers));
  const now = Math.floor(Date.now() / 1000);
  const visitor = counter(`visitor:${visitorId}`, VISITOR_LIMIT, VISITOR_WINDOW_SECONDS, now);
  const site = counter("site", SITE_LIMIT, DAY_SECONDS, now + INDIA_OFFSET_SECONDS);

  const verdict = await spend(visitor, site, cost);
  if (verdict === "visitor") {
    throw new UsageLimitError(
      "Wow, you have been busy! Take a little break and come back in a few minutes.",
      visitor.secondsLeft,
    );
  }
  if (verdict === "site") {
    throw new UsageLimitError("Mitthu is resting now. Come back tomorrow!", site.secondsLeft);
  }
}

function counter(name: string, limit: number, windowSeconds: number, now: number): Counter {
  const window = Math.floor(now / windowSeconds);
  return {
    key: `shiksha:usage:${name}:${window}`,
    limit,
    secondsLeft: (window + 1) * windowSeconds - now,
  };
}

/** Vercel sets these headers itself, so a visitor there cannot fake them. */
function clientIp(headers: Headers): string {
  const forwarded = headers.get("x-vercel-forwarded-for") ?? headers.get("x-forwarded-for");
  return forwarded?.split(",")[0].trim() || "unknown";
}

/** IP addresses are never stored, only a keyed hash that expires with its counter. */
function hashVisitor(ip: string): string {
  return createHmac("sha256", process.env.SARVAM_API_KEY ?? "").update(ip).digest("hex").slice(0, 32);
}

/** Vercel's Upstash integration uses the KV_ names; Upstash's own console uses the others. */
function redisConfig() {
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
  return url && token ? { url, token } : null;
}

async function spend(visitor: Counter, site: Counter, cost: number): Promise<Verdict> {
  const redis = redisConfig();
  if (redis) {
    try {
      return await spendInRedis(redis, visitor, site, cost);
    } catch (error) {
      // Children can keep learning, still limited by the counts this server holds itself.
      console.error("Usage limits could not reach Redis; counting in memory.", error);
    }
  }
  return spendInMemory(visitor, site, cost);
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

async function spendInRedis(
  { url, token }: { url: string; token: string },
  visitor: Counter,
  site: Counter,
  cost: number,
): Promise<Verdict> {
  const command = [
    "EVAL", SPEND_SCRIPT, 2, visitor.key, site.key,
    cost, visitor.limit, visitor.secondsLeft, site.limit, site.secondsLeft,
  ];
  const response = await fetch(url, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(command.map(String)),
    cache: "no-store",
    signal: AbortSignal.timeout(REDIS_TIMEOUT_MS),
  });
  const { result, error } = (await response.json()) as { result?: Verdict; error?: string };
  if (result !== "ok" && result !== "visitor" && result !== "site") {
    throw new Error(error ?? `Unexpected Redis response (${response.status}).`);
  }
  return result;
}

const memory = new Map<string, { used: number; expiresAt: number }>();

/** Used when Redis is not set up. Each server instance counts separately, so it is approximate. */
function spendInMemory(visitor: Counter, site: Counter, cost: number): Verdict {
  const now = Date.now();
  for (const [key, entry] of memory) if (entry.expiresAt <= now) memory.delete(key);

  const used = (counter: Counter) => memory.get(counter.key)?.used ?? 0;
  if (used(visitor) + cost > visitor.limit) return "visitor";
  if (used(site) + cost > site.limit) return "site";
  for (const counter of [visitor, site]) {
    memory.set(counter.key, {
      used: used(counter) + cost,
      expiresAt: now + counter.secondsLeft * 1000,
    });
  }
  return "ok";
}
