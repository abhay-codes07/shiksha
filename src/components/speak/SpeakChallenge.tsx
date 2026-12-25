"use client";

import Link from "next/link";
import { useState } from "react";
import { WordDeck } from "@/components/practice/WordDeck";
import { buttonStyles } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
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
      <Card className="flex flex-col items-center gap-4 text-center">
        <Mascot mood="cheer" className="animate-float" />
        <h1 className="text-3xl font-extrabold">Shabash! Well spoken!</h1>
        <p className="text-lg">You now have ⭐ {progress.stars} stars.</p>
        <Link href="/buddy" className={buttonStyles("grape", "lg")}>
          Talk to Mitthu 🦜
        </Link>
      </Card>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-3xl font-extrabold">🎤 Speaking challenge</h1>
      <WordDeck
        words={words}
        translated={translated}
        language={profile.learnLanguage}
        accent="#7C5CFC"
        finishLabel="Finish 🏁"
        onFinish={() => setDone(true)}
      />
    </div>
  );
}
