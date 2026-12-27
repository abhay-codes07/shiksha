/** Shapes shared by the API routes and the browser. An empty `meaning` or `title` could not be checked. */
export type TranslatedWord = { native: string; roman: string; meaning: string };
export type Story = { title: string; lines: TranslatedWord[] };
export type BookPage = { lines: TranslatedWord[]; words: TranslatedWord[] };
export type BuddyMessage = { role: "user" | "assistant"; content: string };
