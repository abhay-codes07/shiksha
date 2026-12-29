"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { HomeText } from "@/components/HomeText";
import { Celebration } from "@/components/motion";
import { Art, Button, buttonStyles, DoneBadge, Page, tile, TilePicture, TileTitle } from "@/components/ui";
import { WordDeck } from "@/components/WordDeck";
import { SPEAKING_LEVELS, type SpeakingLevel } from "@/content/speakingLevels";
import { useProfile, useProgress, useSaved } from "@/hooks/useStore";
import { teachWord } from "@/lib/lessons";

/** `offset` is where in the level's words this set starts, and `card` how far through it the child is. */
type Challenge = { levelId: string; offset: number; card: number } | null;

/** Pick a level, then say five things aloud. The set moves on as the child learns more words. */
function SpeakingChallenge() {
  const { profile } = useProfile();
  const { progress, isDone, markDone } = useProgress();
  // Saved, so a child carries on where they stopped. The set is chosen once, so it does not change while playing.
  const [challenge, setChallenge] = useSaved<Challenge>(`speak.${profile.learnLanguage}`, null);
  const [finished, setFinished] = useState(false);
  const level = SPEAKING_LEVELS.find(({ id }) => id === challenge?.levelId);

  const start = ({ id }: SpeakingLevel) => setChallenge({ levelId: id, offset: progress.learnedWords.length * 3, card: 0 });

  function finish({ id }: SpeakingLevel) {
    markDone(`speak:${id}`);
    setChallenge(null);
    setFinished(true);
  }

  if (finished) {
    return (
      <Celebration title="Well spoken!">
        <p className="flex items-center gap-2 text-lg text-ink-soft">
          You now have <Art emoji="⭐" size={26} /> {progress.stars} stars.
        </p>
        <div className="mt-2 flex flex-wrap justify-center gap-3">
          <Button variant="outline" size="lg" onClick={() => setFinished(false)}>Pick a level</Button>
          <Link href="/buddy" className={buttonStyles({ size: "lg" })}>Talk to Mitthu <ArrowRight aria-hidden /></Link>
        </div>
      </Celebration>
    );
  }
  if (!challenge || !level) {
    return (
      <div className="flex flex-col gap-5">
        <h1 className="text-3xl font-extrabold sm:text-4xl"><HomeText>Speak up</HomeText></h1>
        <div className="grid gap-3 sm:grid-cols-3 sm:gap-5">
          {SPEAKING_LEVELS.map((level, index) => (
            <button key={level.id} type="button" onClick={() => start(level)} {...tile(level.color, index)}>
              {isDone(`speak:${level.id}`) && <DoneBadge />}
              <TilePicture emoji={level.emoji} />
              <TileTitle color={level.color}>{level.title}</TileTitle>
              <span className="mt-1 leading-snug text-ink-soft"><HomeText>{level.note}</HomeText></span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  const words = [0, 1, 2, 3, 4].map((index) => level.words[(challenge.offset + index * 7) % level.words.length]);
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <Button variant="outline" aria-label="All levels" onClick={() => setChallenge(null)}><ArrowLeft size={20} aria-hidden /></Button>
        <Art emoji={level.emoji} size={48} />
        <h1 className="text-2xl font-extrabold sm:text-3xl"><HomeText>{level.title}</HomeText></h1>
      </div>
      <WordDeck
        words={words}
        translated={words.map((word) => teachWord(word.text, profile.learnLanguage, profile.homeLanguage))}
        language={profile.learnLanguage}
        accent={level.color}
        index={challenge.card}
        onTurn={(card) => setChallenge({ ...challenge, card })}
        finishLabel="Finish"
        onFinish={() => finish(level)}
      />
    </div>
  );
}

export default function SpeakPage() {
  return <Page><SpeakingChallenge /></Page>;
}
