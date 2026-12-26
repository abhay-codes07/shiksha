"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { WordDeck } from "@/components/practice/WordDeck";
import { Art } from "@/components/ui/Art";
import { buttonStyles } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Confetti } from "@/components/ui/Confetti";
import { ErrorNote } from "@/components/ui/ErrorNote";
import { LoadingMascot } from "@/components/ui/LoadingMascot";
import { Mascot } from "@/components/ui/Mascot";
import { ALL_WORDS } from "@/content/topics";
import { useProfile } from "@/hooks/useProfile";
import { useProgress } from "@/hooks/useProgress";
import { useTranslatedWords } from "@/hooks/useTranslatedWords";

const CHALLENGE_SIZE = 5;

/** Five mixed words to say aloud. The set moves on as the child learns more words. */
export function SpeakChallenge() {
  const { profile } = useProfile();
  const { progress } = useProgress();
  const [done, setDone] = useState(false);
  // Frozen when the screen opens, so the set does not change while playing.
  const [offset] = useState(() => (progress.learnedWords.length * 3) % ALL_WORDS.length);

  const words = Array.from(
    { length: CHALLENGE_SIZE },
    (_, index) => ALL_WORDS[(offset + index * 7) % ALL_WORDS.length],
  );
  const { translated, loading, error, retry } = useTranslatedWords(
    `speak-${offset}`,
    words.map((word) => word.text),
    profile.learnLanguage,
    profile.homeLanguage,
  );

  if (error) return <ErrorNote message={error} onRetry={retry} />;
  if (loading || !translated) return <LoadingMascot label="Mitthu is picking words for you…" />;

  if (done) {
    return (
      <Card className="mx-auto flex w-full max-w-2xl flex-col items-center gap-4 py-10! text-center animate-rise">
        <Confetti />
        <Mascot mood="cheer" size={170} />
        <h1 className="text-4xl font-extrabold">Shabash! Well spoken!</h1>
        <p className="flex items-center gap-2 text-lg text-ink-soft">
          You now have <Art emoji="⭐" size={26} /> {progress.stars} stars.
        </p>
        <Link href="/buddy" className={`mt-2 ${buttonStyles("primary", "lg")}`}>
          Talk to Mitthu <ArrowRight aria-hidden />
        </Link>
      </Card>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-3xl font-extrabold">Speaking challenge</h1>
      <WordDeck
        words={words}
        translated={translated}
        language={profile.learnLanguage}
        accent="#5B3DF5"
        finishLabel="Finish"
        onFinish={() => setDone(true)}
      />
    </div>
  );
}
