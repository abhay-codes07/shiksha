"use client";

import { ArrowLeft, ArrowRight, Link2 } from "lucide-react";
import { useState, type CSSProperties } from "react";
import type { Word } from "@/content/topics";
import { useRecorder } from "@/hooks/useRecorder";
import { useSpeaker } from "@/hooks/useSpeaker";
import { useProgress } from "@/hooks/useStore";
import { errorText, transcribe } from "@/lib/api";
import { soundsAlike } from "@/lib/cognates";
import { htmlLang, type LanguageCode } from "@/lib/languages";
import { splitWords } from "@/lib/readAlong";
import { scoreSpeech } from "@/lib/scoring";
import type { TranslatedWord } from "@/types";
import { MicButton } from "./MicButton";
import { Confetti } from "./motion";
import { Reading } from "./Reading";
import { ListenButton, SpokenText } from "./Sound";
import { Art, Button, Card, Segments, Stars, tint } from "./ui";

type WordDeckProps = {
  words: Word[];
  translated: TranslatedWord[];
  language: LanguageCode;
  accent: string;
  /** Which card is showing. The screen that owns the deck keeps it, so it can be saved. */
  index: number;
  onTurn: (index: number) => void;
  finishLabel: string;
  onFinish: () => void;
};

/** Steps through a set of words one practice card at a time. */
export function WordDeck({ words, translated, language, accent, index: place, onTurn, finishLabel, onFinish }: WordDeckProps) {
  const [direction, setDirection] = useState(1);
  // A saved place could be past the end if the set has become shorter since.
  const index = Math.min(place, words.length - 1);
  const word = words[index];
  function turn(step: 1 | -1) {
    setDirection(step);
    onTurn(index + step);
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <div className="flex flex-1 gap-1.5" aria-hidden><Segments total={words.length} reached={index} color={accent} /></div>
        <span className="font-bold text-ink-soft tabular-nums">{index + 1}/{words.length}</span>
      </div>

      <div key={word.id} className="animate-next" style={{ "--from": `${direction * 56}px` } as CSSProperties}>
        <PracticeCard
          wordKey={`${language}:${word.id}`}
          emoji={word.emoji}
          word={translated[index]}
          language={language}
          accent={accent}
          others={translated.filter((_, other) => other !== index).map((item) => item.native)}
        />
      </div>

      <div className="flex justify-between gap-3">
        <Button variant="outline" onClick={() => turn(-1)} disabled={index === 0}><ArrowLeft size={20} aria-hidden /> Back</Button>
        {index === words.length - 1
          ? <Button onClick={onFinish}>{finishLabel} <ArrowRight size={20} aria-hidden /></Button>
          : <Button variant="ink" onClick={() => turn(1)}>Next <ArrowRight size={20} aria-hidden /></Button>}
      </div>
    </div>
  );
}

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
function PracticeCard({ wordKey, emoji, word, language, accent, others }: PracticeCardProps) {
  const speaker = useSpeaker();
  const recorder = useRecorder();
  const { addWordStars, markWordLearned } = useProgress();
  const [checking, setChecking] = useState(false);
  const [result, setResult] = useState<ReturnType<typeof scoreSpeech> & { heard: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function check(clip: Blob) {
    setChecking(true);
    try {
      const { transcript: heard } = await transcribe(clip, language);
      const scored = scoreSpeech({ expected: word.native, roman: word.roman, language, others }, heard);
      setResult({ ...scored, heard });
      addWordStars(wordKey, scored.stars);
      if (scored.stars >= 2) markWordLearned(wordKey);
    } catch (cause) {
      setError(errorText(cause));
    } finally {
      setChecking(false);
    }
  }

  function record() {
    // Mitthu must not be talking into the child's recording.
    speaker.stop();
    setResult(null);
    setError(null);
    recorder.start(check);
  }

  const problem = error ?? recorder.error ?? speaker.error;
  // Some languages build very long words; those are set smaller so they stay on one line. So are sentences.
  const parts = splitWords(word.native);
  const isLong = parts.length > 3 || parts.some((part) => part.length > 9);

  return (
    <Card className="overflow-hidden p-0! sm:p-0!">
      {result?.stars === 3 && <Confetti />}
      <div className="grid md:grid-cols-2">
        <div
          className="flex min-w-0 flex-col items-center justify-center gap-2 px-5 py-4 text-center md:min-h-116 md:gap-6 md:py-10"
          style={{ backgroundColor: tint(accent) }}
        >
          <Art emoji={emoji} size={208} className="h-28 w-28 drop-shadow-xl animate-pop md:h-52 md:w-52" />
          <div>
            <p
              className={`leading-tight font-extrabold wrap-anywhere ${isLong ? "text-3xl md:text-4xl" : "text-5xl md:text-6xl"}`}
              style={{ color: accent }}
            >
              <SpokenText text={word.native} language={language} word={speaker.wordIn(word.native)} />
            </p>
            <p className="mt-1 text-xl font-medium text-ink-soft"><Reading word={word} language={language} /></p>
            <p className="mt-1 text-2xl font-bold">{word.meaning}</p>
            {soundsAlike(word.native, word.meaning) && (
              <p className="mt-2 inline-flex items-center gap-2 rounded-full bg-white px-4 py-1.5 font-bold text-leaf animate-pop">
                <Link2 size={20} className="shrink-0" aria-hidden /> You already know this word!
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-col items-center justify-center gap-2 px-5 pt-5 pb-3 text-center md:gap-6 md:py-6">
          {/* Side by side on a phone, so the stars land above the bottom bar. */}
          <div className="flex w-full items-center justify-evenly md:flex-col md:gap-8">
            <ListenButton speaker={speaker} text={word.native} language={language} />
            <MicButton stream={recorder.stream} busy={checking} onStart={record} onStop={recorder.stop} />
          </div>
          <div className="flex min-h-30 items-center" aria-live="polite">
            {result && (
              <div className="flex flex-col items-center gap-1">
                <Stars earned={result.stars} />
                <p className="text-xl font-bold">{result.message}</p>
                {result.heard && <p className="text-ink-soft">I heard: <span lang={htmlLang(language)}>{result.heard}</span></p>}
              </div>
            )}
            {problem && <p className="font-semibold text-rose">{problem}</p>}
          </div>
        </div>
      </div>
    </Card>
  );
}
