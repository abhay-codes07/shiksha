import { htmlLang, type LanguageCode } from "@/lib/languages";
import { splitWords } from "@/lib/readAlong";

type SpokenTextProps = {
  text: string;
  language: LanguageCode;
  /** The word being said right now, or -1 when this text is not playing. */
  spokenWord: number;
};

/** Text that lights up word by word as Mitthu reads it. */
export function SpokenText({ text, language, spokenWord }: SpokenTextProps) {
  return (
    <span lang={htmlLang(language)}>
      {splitWords(text).map((word, index) => (
        <span key={index}>
          {index > 0 && " "}
          <span
            className={`-mx-0.5 rounded-lg box-decoration-clone px-0.5 transition-colors duration-150 ${
              index === spokenWord ? "bg-[#ffd45c] text-ink" : ""
            }`}
          >
            {word}
          </span>
        </span>
      ))}
    </span>
  );
}
