import "server-only";
import { unstable_rethrow } from "next/navigation";
import { SarvamAIError } from "sarvamai";
import { isLanguageCode, type LanguageCode } from "@/lib/languages";
import { MissingApiKeyError } from "@/lib/sarvam/client";
import { spendUsage, UsageLimitError } from "./usage";

/** A problem with the request itself; its message is safe to show to the user. */
export class BadRequestError extends Error {}

export function requireLanguage(value: unknown, field: string): LanguageCode {
  if (!isLanguageCode(value)) throw new BadRequestError(`"${field}" is not a supported language.`);
  return value;
}

export function requireText(value: unknown, field: string, maxLength: number): string {
  if (typeof value !== "string" || !value.trim()) {
    throw new BadRequestError(`"${field}" is required.`);
  }
  if (value.length > maxLength) throw new BadRequestError(`"${field}" is too long.`);
  return value.trim();
}

/** Run `tasks` a few at a time, so a burst of calls stays inside Sarvam's rate limits. */
export async function inBatches<T, R>(
  items: T[],
  batchSize: number,
  task: (item: T) => Promise<R>,
): Promise<R[]> {
  const results: R[] = [];
  for (let start = 0; start < items.length; start += batchSize) {
    results.push(...(await Promise.all(items.slice(start, start + batchSize).map(task))));
  }
  return results;
}

/** Turns any failure into a short, friendly JSON error with a fitting status code. */
function toErrorResponse(error: unknown): Response {
  if (error instanceof BadRequestError) {
    return Response.json({ error: error.message }, { status: 400 });
  }
  if (error instanceof UsageLimitError) {
    return Response.json(
      { error: error.message },
      { status: 429, headers: { "Retry-After": String(error.retryAfterSeconds) } },
    );
  }
  if (error instanceof MissingApiKeyError) {
    return Response.json(
      { error: "Shiksha is not set up yet. Ask a grown-up to add the SARVAM_API_KEY." },
      { status: 503 },
    );
  }
  if (error instanceof SarvamAIError) {
    console.error("Sarvam API error", error.statusCode, error.body);
    if (error.statusCode === 401 || error.statusCode === 403) {
      return Response.json({ error: "The Sarvam API key is not valid." }, { status: 503 });
    }
    if (error.statusCode === 402) {
      return Response.json({ error: "The Sarvam credits have run out." }, { status: 503 });
    }
    if (error.statusCode === 429) {
      return Response.json(
        { error: "Too many friends are learning right now. Try again in a moment." },
        { status: 429 },
      );
    }
    return Response.json({ error: "Mitthu could not reach Sarvam. Please try again." }, { status: 502 });
  }
  console.error(error);
  return Response.json({ error: "Something went wrong. Please try again." }, { status: 500 });
}

/**
 * Wraps a route handler so every route is rate limited and reports errors the same way.
 * `cost` is about how many Sarvam calls one request makes.
 */
export function route(cost: number, handler: (request: Request) => Promise<Response>) {
  return async (request: Request): Promise<Response> => {
    try {
      await spendUsage(request.headers, cost);
      return await handler(request);
    } catch (error) {
      // Next.js uses thrown signals internally; those must pass through untouched.
      unstable_rethrow(error);
      return toErrorResponse(error);
    }
  };
}
