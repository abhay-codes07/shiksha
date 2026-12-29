"use client";

import { ArrowRight, Eye } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { HomeText } from "@/components/HomeText";
import { MicButton } from "@/components/MicButton";
import { Celebration, Confetti, Mascot } from "@/components/motion";
import { ListenButton, SpokenText } from "@/components/Sound";
import { Art, Button, buttonStyles, Card, Page, Segments, Stars } from "@/components/ui";
import type { Word } from "@/content/topics";
import { useSayIt } from "@/hooks/useSayIt";
import { useSpeaker } from "@/hooks/useSpeaker";
import { useProfile, useProgress, useSaved } from "@/hooks/useStore";
import { findWord, knownWords, wordsForDay } from "@/lib/knownWords";
import { teachWord } from "@/lib/lessons";
import { dayKey } from "@/lib/streak";

const WORDS_A_DAY = 5;
/** With fewer than this there is nothing worth forgetting. */
const FEWEST_WORDS = 3;
const REWARD = 5;

/** Today's words, chosen once so they do not change as more are learnt, and how many have been taught. */
type Round = { day: string; wordIds: string[]; taught: number };
const NO_ROUND: Round = { day: "", wordIds: [], taught: 0 };

/** Once a day Mitthu forgets a few words the child knows, and the child teaches them back: revision, from the teacher's side. */
function MitthuForgot() {
  const { profile } = useProfile();
  const { progress, addStars } = useProgress();
  const language = profile.learnLanguage;
  const [saved, setRound] = useSaved(`remember.${language}`, NO_ROUND);
  const known = knownWords(progress.learnedWords, language);
  const today = dayKey(new Date());

  if (saved.day !== today && known.length < FEWEST_WORDS) {
    return (
      <Card centered className="max-w-lg gap-4">
        <Mascot size={150} />
        <h1 className="text-3xl font-extrabold">Mitthu has not forgotten anything yet!</h1>
        <p className="text-lg text-ink-soft">Learn {FEWEST_WORDS} words first. Then come back and help him remember.</p>
        <Link href="/learn" className={buttonStyles({ size: "lg" })}><HomeText>Learn words</HomeText> <ArrowRight aria-hidden /></Link>
      </Card>
    );
  }

  const round = saved.day === today
    ? saved
    : { day: today, wordIds: wordsForDay(known, today, WORDS_A_DAY).map((word) => word.id), taught: 0 };
  const words = round.wordIds.flatMap((id) => findWord(id) ?? []);
  const word = words[round.taught];
  if (!word) {
    return (
      <Celebration title="Mitthu remembers everything!">
        <p className="text-lg text-ink-soft">You are a wonderful teacher. Come back tomorrow, he may forget again!</p>
        <Link href="/" className={buttonStyles({ size: "lg" })}><HomeText>Home</HomeText> <ArrowRight aria-hidden /></Link>
      </Celebration>
    );
  }

  function next() {
    const taught = round.taught + 1;
    setRound({ ...round, taught });
    if (taught === words.length) addStars(REWARD);
  }
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-4">
      <div className="flex gap-1.5" aria-hidden><Segments total={words.length} reached={round.taught} /></div>
      <Question key={word.id} word={word} others={words.filter((other) => other !== word)} onNext={next} />
    </div>
  );
}

/** One forgotten word. The child sees the picture and its meaning, and says the word from memory. */
function Question({ word, others, onNext }: { word: Word; others: Word[]; onNext: () => void }) {
  const { learnLanguage: language, homeLanguage } = useProfile().profile;
  const speaker = useSpeaker();
  const sayIt = useSayIt(language);
  const [shown, setShown] = useState(false);
  const teach = (item: Word) => teachWord(item.text, language, homeLanguage);
  const answer = teach(word);
  const remembered = (sayIt.said?.stars ?? 0) >= 2;
  const open = shown || remembered;

  function record() {
    speaker.stop();
    const target = { key: `${language}:${word.id}`, word: answer, others: others.map((other) => teach(other).native) };
    // Mitthu says it back, as someone who has just been reminded would.
    sayIt.record(target, ({ stars }) => { if (stars >= 2) speaker.speak(answer.native, language); });
  }

  const problem = sayIt.error ?? speaker.error;
  return (
    <Card centered className="gap-4 animate-next!">
      {remembered && <Confetti />}
      <div className="flex items-center gap-3 text-left">
        <Mascot size={120} className="h-24 w-24" mood={remembered ? "cheer" : "think"} talking={speaker.talking} />
        <h1 className="text-2xl font-extrabold sm:text-3xl">
          <HomeText>{remembered ? "Yes! Now I remember. Thank you!" : "Oh no, I forgot! What is this word?"}</HomeText>
        </h1>
      </div>
      <Art emoji={word.emoji} size={160} className="h-32 w-32 animate-pop" />
      <p className="text-2xl font-bold">{answer.meaning}</p>
      {open && (
        <p className="text-4xl font-extrabold text-accent wrap-anywhere animate-pop">
          <SpokenText text={answer.native} language={language} word={speaker.wordIn(answer.native)} />
        </p>
      )}

      {!remembered && <MicButton stream={sayIt.stream} busy={sayIt.checking} onStart={record} onStop={sayIt.stop} />}
      <div className="flex flex-col items-center gap-2" aria-live="polite">
        {sayIt.said && <Stars earned={sayIt.said.stars} />}
        {sayIt.said && !remembered && <p className="text-xl font-bold"><HomeText>{sayIt.said.message}</HomeText></p>}
        {problem && <p className="font-semibold text-rose">{problem}</p>}
      </div>

      <div className="flex flex-wrap justify-center gap-3">
        {open
          ? <ListenButton speaker={speaker} text={answer.native} language={language} />
          : <Button variant="outline" size="lg" onClick={() => setShown(true)}><Eye aria-hidden /> <HomeText>I forgot too</HomeText></Button>}
        {open && <Button size="lg" onClick={onNext} disabled={sayIt.stream !== null || sayIt.checking}><HomeText>Next</HomeText> <ArrowRight aria-hidden /></Button>}
      </div>
    </Card>
  );
}

export default function RememberPage() {
  return <Page><MitthuForgot /></Page>;
}
