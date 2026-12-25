/** Shapes shared by the API routes and the browser. */

export type TranslatedWord = {
  /** The word in the language being learnt, in its own script. */
  native: string;
  /** The same word written in Latin letters, as a reading aid. */
  roman: string;
  /** The meaning in the child's home language. */
  meaning: string;
};

export type StoryLine = TranslatedWord;

export type Story = {
  title: string;
  lines: StoryLine[];
};

export type BuddyMessage = {
  role: "user" | "assistant";
  content: string;
};
