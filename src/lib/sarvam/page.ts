import "server-only";
import type { LanguageCode } from "@/lib/languages";
import type { PageBlock } from "@/lib/pageLines";
import { getSarvam } from "./client";

const FIRST_LOOK_MS = 800;
const POLL_MS = 600;
/** A page usually takes one or two seconds. */
const TIMEOUT_MS = 30_000;
const UNFINISHED = new Set(["pending", "running"]);

export class PageTimeoutError extends Error {}

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

/** Reads the printed text on a photo of a page, using Sarvam Vision. */
export async function readPage(photo: Blob, language: LanguageCode): Promise<PageBlock[]> {
  const { docAi } = getSarvam();
  // The file gets a fixed name, so nothing about the child's device is passed on.
  const file = new File([photo], "page.jpg", { type: photo.type });
  const job = await docAi.parse({
    file: [file],
    language,
    output_format: "json",
    content_type: "printed",
    auto_orient: true,
  });

  const deadline = Date.now() + TIMEOUT_MS;
  await wait(FIRST_LOOK_MS);
  while (UNFINISHED.has((await docAi.getStatus(job.job_id)).status)) {
    if (Date.now() > deadline) throw new PageTimeoutError();
    await wait(POLL_MS);
  }

  const results = await docAi.getResults(job.job_id);
  if (results.type !== "digitise") return [];
  return results.documents.flatMap((document) => document.pages ?? []).flatMap((page) => page.blocks ?? []);
}
