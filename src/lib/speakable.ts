/** The longest text `/api/speak` will read aloud in one go. */
export const MAX_SPOKEN_LENGTH = 400;

/** Shortens text to what can be spoken, ending on a whole sentence (or word) where possible. */
export function fitForSpeech(text: string, maxLength = MAX_SPOKEN_LENGTH): string {
  if (text.length <= maxLength) return text;
  const start = text.slice(0, maxLength);
  const wholeSentences = start.match(/^[\s\S]*[.!?।॥]/)?.[0];
  const wholeWords = start.match(/^[\s\S]*(?=\s)/)?.[0];
  return (wholeSentences ?? wholeWords ?? start).trim();
}
