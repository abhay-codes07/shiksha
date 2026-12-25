import type { LanguageCode } from "@/lib/languages";
import type { BuddyMessage } from "@/types";

export type ChatLine = BuddyMessage & {
  /** Mitthu's reply explained in the child's home language. */
  meaning?: string;
};

type ChatBubbleProps = {
  line: ChatLine;
  language: LanguageCode;
  playing: boolean;
  onPlay: () => void;
};

export function ChatBubble({ line, language, playing, onPlay }: ChatBubbleProps) {
  if (line.role === "user") {
    return (
      <p className="max-w-[85%] self-end rounded-3xl rounded-br-md bg-grape px-5 py-3 font-display text-xl font-bold text-white animate-pop">
        {line.content}
      </p>
    );
  }

  return (
    <div className="max-w-[85%] self-start rounded-3xl rounded-bl-md border-2 border-line bg-white px-5 py-3 animate-pop">
      <p className="font-display text-2xl font-bold" lang={language}>
        {line.content}
      </p>
      {line.meaning && <p className="mt-1 text-ink-soft">{line.meaning}</p>}
      <button
        type="button"
        onClick={onPlay}
        className="mt-2 rounded-full bg-teal px-3 py-1 font-display text-sm font-bold text-white"
      >
        <span className={playing ? "inline-block animate-wiggle" : ""} aria-hidden>
          {playing ? "🔊" : "🔈"}
        </span>{" "}
        Hear again
      </button>
    </div>
  );
}
