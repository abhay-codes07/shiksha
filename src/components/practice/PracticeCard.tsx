"use client";

import { Art } from "@/components/ui/Art";
import { Card } from "@/components/ui/Card";
import { Confetti } from "@/components/ui/Confetti";
import { Stars } from "@/components/ui/Stars";
import { useProgress } from "@/hooks/useProgress";
import { useSayIt } from "@/hooks/useSayIt";
import { useSpeaker } from "@/hooks/useSpeaker";
import { htmlLang, type LanguageCode } from "@/lib/languages";
import { splitWords } from "@/lib/readAlong";
import { tint } from "@/lib/tint";
import type { TranslatedWord } from "@/types";
import { ListenButton } from "./ListenButton";
import { MicButton } from "./MicButton";
import { SpokenText } from "./SpokenText";

type PracticeCardProps = {
  /** Unique per word and language, e.g. "hi-IN:animals-3". */
  wordKey: string;
  emoji: string;
  word: TranslatedWord;
  language: LanguageCode;
  accent: string;
  /** The other words in this set; saying one of them is a clear wrong answer. */
  others: string[];
};

/** One word: see it, hear it, say it, and earn stars for saying it well. */
export function PracticeCard({
  wordKey,
  emoji,
  word,
  language,
  accent,
  others,
}: PracticeCardProps) {
  const speaker = useSpeaker();
  const sayIt = useSayIt(language);
  const { addStars, markWordLearned } = useProgress();

  function handleRecord() {
    // Mitthu must not be talking into the child's recording.
    speaker.stop();
    sayIt.start({ expected: word.native, roman: word.roman, others }, (scored) => {
      addStars(scored.stars);
      if (scored.stars >= 2) markWordLearned(wordKey);
    });
  }

  const problem = sayIt.error ?? speaker.error;

  const playing = speaker.speaking === word.native;
  // Some languages build very long words; those are set smaller so they stay on one line.
  const longestWord = Math.max(...splitWords(word.native).map((part) => part.length));
  const wordSize = longestWord > 9 ? "text-3xl md:text-4xl" : "text-5xl md:text-6xl";

  return (
    <Card className="overflow-hidden p-0! sm:p-0!">
      {sayIt.result?.stars === 3 && <Confetti />}

      <div className="grid md:grid-cols-2">
        <div
          className="flex min-w-0 flex-col items-center justify-center gap-2 px-5 py-4 text-center md:min-h-116 md:gap-6 md:py-10"
          style={{ backgroundColor: tint(accent) }}
        >
          <Art emoji={emoji} size={208} className="h-28 w-28 drop-shadow-xl animate-pop md:h-52 md:w-52" />
          <div>
            <p className={`leading-tight font-extrabold wrap-anywhere ${wordSize}`} style={{ color: accent }}>
              <SpokenText
                text={word.native}
                language={language}
                spokenWord={playing ? speaker.spokenWord : -1}
              />
            </p>
            <p className="mt-1 text-xl font-medium text-ink-soft">{word.roman}</p>
            <p className="mt-1 text-2xl font-bold">{word.meaning}</p>
          </div>
        </div>

        <div className="flex flex-col items-center justify-center gap-2 px-5 pt-5 pb-3 text-center md:gap-6 md:py-6">
          {/* Side by side on a phone, so the stars land above the bottom bar. */}
          <div className="flex w-full items-center justify-evenly md:flex-col md:gap-8">
            <ListenButton
              active={playing}
              sounding={playing && speaker.spokenWord >= 0}
              onClick={() => speaker.speak(word.native, language)}
            />

            <MicButton
              stream={sayIt.stream}
              busy={sayIt.checking}
              onStart={handleRecord}
              onStop={sayIt.stop}
            />
          </div>

          <div className="flex min-h-30 items-center" aria-live="polite">
            {sayIt.result && (
              <div className="flex flex-col items-center gap-1">
                <Stars earned={sayIt.result.stars} />
                <p className="text-xl font-bold">{sayIt.result.message}</p>
                {sayIt.result.heard && (
                  <p className="text-ink-soft">
                    I heard: <span lang={htmlLang(language)}>{sayIt.result.heard}</span>
                  </p>
                )}
              </div>
            )}
            {problem && <p className="font-semibold text-rose">{problem}</p>}
          </div>
        </div>
      </div>
    </Card>
  );
}
