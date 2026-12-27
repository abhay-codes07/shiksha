/**
 * Mayura sometimes leaves a run of dots where it skipped a word: "I love dogs .... Do you?".
 * Those become one full stop; a normal "wait..." is left alone. It also sometimes opens a
 * bracket or a quotation and never closes it.
 */
export function tidyTranslation(text: string): string {
  return text
    .replace(/[.!?]?\s+\.{2,}(?=\s|$)|\.{4,}/g, ".")
    .replace(/\s{2,}/g, " ")
    .trim()
    .replace(/^\((?!.*\))|^["“](?!.*["”])/, "");
}
