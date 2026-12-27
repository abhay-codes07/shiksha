/** Shapes shared by the API routes and the browser. */

export type TranslatedWord = {
  /** The word in the language being learnt, in its own script. */
  native: string;
  /** The same word written in Latin letters, as a reading aid. */
  roman: string;
  /** The meaning in the child's home language, or "" if it could not be checked. */
  meaning: string;
};

export type StoryLine = TranslatedWord;

export type Story = {
  /** In the language being learnt, or "" if it could not be checked. */
  title: string;
  lines: StoryLine[];
};

/** A photographed school book page, ready to read along with. */
export type BookPage = {
  lines: StoryLine[];
  /** A few words from the page to practise saying. */
  words: TranslatedWord[];
};

export type BuddyMessage = {
  role: "user" | "assistant";
  content: string;
};
