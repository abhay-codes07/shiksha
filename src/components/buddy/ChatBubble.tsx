import { SoundIcon } from "@/components/practice/SoundIcon";
import { SpokenText } from "@/components/practice/SpokenText";
import type { LanguageCode } from "@/lib/languages";
import type { BuddyMessage } from "@/types";

export type ChatLine = BuddyMessage & {
  /** Mitthu's reply explained in the child's home language. */
  meaning?: string;
};

type ChatBubbleProps = {
  line: ChatLine;
  language: LanguageCode;
  /** Playing or still loading. */
  active: boolean;
  spokenWord: number;
  onPlay: () => void;
};

export function ChatBubble({ line, language, active, spokenWord, onPlay }: ChatBubbleProps) {
  if (line.role === "user") {
    return (
      <p className="max-w-[85%] origin-bottom-right self-end rounded-3xl rounded-br-md bg-grape px-5 py-3 text-xl font-semibold text-white animate-pop">
        {line.content}
      </p>
    );
  }

  return (
    <div className="max-w-[88%] origin-bottom-left self-start rounded-3xl rounded-bl-md bg-white px-5 py-4 shadow-card ring-1 ring-line/70 animate-pop">
      <p className="text-2xl leading-snug font-bold">
        <SpokenText text={line.content} language={language} spokenWord={active ? spokenWord : -1} />
      </p>
      {line.meaning && <p className="mt-1.5 text-lg text-ink-soft">{line.meaning}</p>}
      <button
        type="button"
        onClick={onPlay}
        className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-full bg-teal/10 px-4 font-bold text-teal transition duration-200 hover:bg-teal/20 active:scale-95"
      >
        <SoundIcon active={active} sounding={spokenWord >= 0} size={20} />
        Hear again
      </button>
    </div>
  );
}
