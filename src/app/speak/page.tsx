"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Celebration } from "@/components/motion";
import { Art, buttonStyles, Page } from "@/components/ui";
import { WordDeck } from "@/components/WordDeck";
import { ALL_WORDS } from "@/content/topics";
import { useProfile, useProgress } from "@/hooks/useStore";
import { teachWord } from "@/lib/lessons";

/** Five mixed words to say aloud. The set moves on as the child learns more words. */
export default function SpeakPage() {
  const { profile } = useProfile();
  const { progress } = useProgress();
  const [done, setDone] = useState(false);
  // Frozen when the screen opens, so the set does not change while playing.
  const [offset] = useState(() => progress.learnedWords.length * 3);
  const words = [0, 1, 2, 3, 4].map((index) => ALL_WORDS[(offset + index * 7) % ALL_WORDS.length]);

  return (
    <Page>
      {done ? (
        <Celebration title="Shabash! Well spoken!">
          <p className="flex items-center gap-2 text-lg text-ink-soft">
            You now have <Art emoji="⭐" size={26} /> {progress.stars} stars.
          </p>
          <Link href="/buddy" className={`mt-2 ${buttonStyles({ size: "lg" })}`}>Talk to Mitthu <ArrowRight aria-hidden /></Link>
        </Celebration>
      ) : (
        <div className="flex flex-col gap-4">
          <h1 className="text-3xl font-extrabold">Speaking challenge</h1>
          <WordDeck
            words={words}
            translated={words.map((word) => teachWord(word.text, profile.learnLanguage, profile.homeLanguage))}
            language={profile.learnLanguage}
            accent="#5B3DF5"
            finishLabel="Finish"
            onFinish={() => setDone(true)}
          />
        </div>
      )}
    </Page>
  );
}
