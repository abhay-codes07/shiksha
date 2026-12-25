"use client";

import { Card } from "@/components/ui/Card";
import { Confetti } from "@/components/ui/Confetti";
import { Stars } from "@/components/ui/Stars";
import { useProgress } from "@/hooks/useProgress";
import { useSayIt } from "@/hooks/useSayIt";
import { useSpeaker } from "@/hooks/useSpeaker";
import type { LanguageCode } from "@/lib/languages";
import type { TranslatedWord } from "@/types";
import { ListenButton } from "./ListenButton";
import { MicButton } from "./MicButton";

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
    sayIt.start({ expected: word.native, roman: word.roman, others }, (scored) => {
      addStars(scored.stars);
      if (scored.stars >= 2) markWordLearned(wordKey);
    });
  }

  const problem = sayIt.error ?? speaker.error;

  return (
    <Card className="flex flex-col items-center gap-4 text-center animate-pop">
      {sayIt.result?.stars === 3 && <Confetti />}

      <div
        className="flex h-36 w-36 items-center justify-center rounded-full text-8xl"
        style={{ backgroundColor: `${accent}22` }}
        aria-hidden
      >
        {emoji}
      </div>

      <div>
        <p className="font-display text-5xl font-extrabold" style={{ color: accent }} lang={language}>
          {word.native}
        </p>
        <p className="mt-1 text-xl font-semibold text-ink-soft">{word.roman}</p>
        <p className="mt-1 text-lg">{word.meaning}</p>
      </div>

      <ListenButton
        playing={speaker.speaking === word.native}
        onClick={() => speaker.speak(word.native, language)}
      />

      <MicButton
        recording={sayIt.recording}
        busy={sayIt.checking}
        onStart={handleRecord}
        onStop={sayIt.stop}
      />

      <div className="min-h-24" aria-live="polite">
        {sayIt.result && (
          <div className="flex flex-col items-center gap-1">
            <Stars earned={sayIt.result.stars} />
            <p className="font-display text-xl font-bold">{sayIt.result.message}</p>
            {sayIt.result.heard && (
              <p className="text-sm text-ink-soft">
                I heard: <span lang={language}>{sayIt.result.heard}</span>
              </p>
            )}
          </div>
        )}
        {problem && <p className="font-semibold text-rose-dark">{problem}</p>}
      </div>
    </Card>
  );
}
