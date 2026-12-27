import "server-only";
import { unstable_rethrow } from "next/navigation";
import { SarvamAIError } from "sarvamai";
import { isLanguageCode, type LanguageCode } from "@/lib/languages";
import { FriendlyError, spendUsage } from "./usage";

export { FriendlyError };

export function requireLanguage(value: unknown, field: string): LanguageCode {
  if (!isLanguageCode(value)) throw new FriendlyError(`"${field}" is not a supported language.`);
  return value;
}

export function requireText(value: unknown, field: string, maxLength: number): string {
  if (typeof value !== "string" || !value.trim()) throw new FriendlyError(`"${field}" is required.`);
  if (value.length > maxLength) throw new FriendlyError(`"${field}" is too long.`);
  return value.trim();
}

/** Audio and photos: the browser keeps them well under this. */
export function requireFile(value: unknown, missing: string, tooBig: string): File {
  if (!(value instanceof File) || value.size === 0) throw new FriendlyError(missing);
  if (value.size > 4 * 1024 * 1024) throw new FriendlyError(tooBig);
  return value;
}

const INVALID_KEY = new FriendlyError("The Sarvam API key is not valid.", 503);
const SARVAM_PROBLEMS: Record<number, FriendlyError> = {
  401: INVALID_KEY,
  403: INVALID_KEY,
  402: new FriendlyError("The Sarvam credits have run out.", 503),
  429: new FriendlyError("Too many friends are learning right now. Try again in a moment.", 429),
};

function toFriendlyError(error: unknown): FriendlyError {
  if (error instanceof FriendlyError) return error;
  if (error instanceof SarvamAIError) {
    console.error("Sarvam API error", error.statusCode, error.body);
    return SARVAM_PROBLEMS[error.statusCode ?? 0] ?? new FriendlyError("Mitthu could not reach Sarvam. Please try again.", 502);
  }
  console.error(error);
  return new FriendlyError("Something went wrong. Please try again.", 500);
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
      const { message, status, retryAfterSeconds } = toFriendlyError(error);
      const headers = retryAfterSeconds ? { "Retry-After": String(retryAfterSeconds) } : undefined;
      return Response.json({ error: message }, { status, headers });
    }
  };
}
