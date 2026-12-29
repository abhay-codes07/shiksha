"use client";

import { ArrowRight, Check, Eye, EyeOff, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { useSpeaker } from "@/hooks/useSpeaker";
import { useProgress } from "@/hooks/useStore";
import { htmlLang, type LanguageCode } from "@/lib/languages";
import type { TranslatedWord } from "@/types";
import { Confetti } from "./motion";
import { Reading as HowToSay } from "./Reading";
import { SoundIcon, SpokenText } from "./Sound";
import { Art, Button, Card, Stars, tint } from "./ui";

/** How far the child has got: which lines they have heard, and whether they finished. */
export type Reading = { heard: number[]; finished: boolean };
export const NOT_STARTED: Reading = { heard: [], finished: false };

type ReadAlongProps = {
  title: string;
  /** False when the title is in English rather than the language being learnt. */
  titleIsNative: boolean;
  lines: TranslatedWord[];
  language: LanguageCode;
  emoji: string;
  color: string;
  reading: Reading;
  onReading: (reading: Reading) => void;
  finishLabel: string;
  finishedTitle: string;
  onFinish?: () => void;
  nextLabel: string;
  onNext: () => void;
};

/** A story or book page, line by line. Tap a line to hear it; meanings can be shown or hidden. */
export function ReadAlong({
  title, titleIsNative, lines, language, emoji, color, reading, onReading, finishLabel, finishedTitle, onFinish, nextLabel, onNext,
}: ReadAlongProps) {
  const speaker = useSpeaker();
  const { addStars } = useProgress();
  const [showMeaning, setShowMeaning] = useState(false);
  const { heard, finished } = reading;
  const heardAll = heard.length === lines.length;

  function playLine(index: number) {
    speaker.speak(lines[index].native, language);
    if (!heard.includes(index)) onReading({ ...reading, heard: [...heard, index] });
  }

  function finish() {
    onReading({ ...reading, finished: true });
    addStars(3);
    onFinish?.();
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-4 animate-rise">
      {finished && <Confetti />}
      <div className="flex items-center gap-4 rounded-3xl p-5 sm:p-7" style={{ backgroundColor: tint(color) }}>
        <div className="flex-1">
          <h1 className="text-3xl font-extrabold sm:text-4xl" style={{ color }} lang={titleIsNative ? htmlLang(language) : undefined}>
            {title}
          </h1>
          <p className="mt-2 text-ink-soft">Tap a line and follow the words as Mitthu reads.</p>
        </div>
        <Art emoji={emoji} size={120} className="h-20 w-20 sm:h-30 sm:w-30" />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="flex items-center gap-1.5 text-ink-soft">
          <ShieldCheck size={20} className="shrink-0 text-leaf" aria-hidden /> Meanings are checked twice
        </p>
        <Button variant="outline" className="ml-auto" onClick={() => setShowMeaning(!showMeaning)} aria-pressed={showMeaning}>
          {showMeaning ? <EyeOff size={20} aria-hidden /> : <Eye size={20} aria-hidden />}
          {showMeaning ? "Hide meaning" : "Show meaning"}
        </Button>
      </div>

      <ol className="flex flex-col gap-3">
        {lines.map((line, index) => {
          const word = speaker.wordIn(line.native);
          const active = word !== null;
          const wasHeard = heard.includes(index);
          return (
            <li key={index} className="animate-rise" style={{ animationDelay: `${index * 70}ms` }}>
              <button
                type="button"
                onClick={() => playLine(index)}
                className={`flex w-full items-start gap-4 rounded-3xl bg-white p-4 text-left transition duration-300 ease-glide active:scale-[0.99] sm:p-5 ${
                  active ? "scale-[1.015] shadow-lift ring-2 ring-ink" : "ring-1 ring-line hover:shadow-card"
                }`}
              >
                <span
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full transition-colors ${
                    active ? "bg-ink text-white" : wasHeard ? "bg-leaf text-white" : "bg-canvas text-ink"
                  }`}
                >
                  {wasHeard && !active ? <Check size={24} strokeWidth={3} aria-hidden /> : <SoundIcon word={word} />}
                </span>
                <span>
                  <span className="block text-2xl leading-snug font-bold sm:text-[1.7rem]">
                    <SpokenText text={line.native} language={language} word={word} />
                  </span>
                  <span className="mt-1 block text-ink-soft"><HowToSay word={line} language={language} /></span>
                  {showMeaning && (
                    <span className={`mt-1 block animate-rise ${line.meaning ? "text-lg font-medium" : "text-ink-soft italic"}`}>
                      {line.meaning || "Mitthu is not sure what this one means. Ask a grown-up!"}
                    </span>
                  )}
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      {speaker.error && <p className="font-semibold text-rose">{speaker.error}</p>}

      <Card className="flex flex-col items-center gap-3 text-center">
        {finished ? (
          <>
            <Stars earned={3} />
            <p className="text-2xl font-extrabold">{finishedTitle}</p>
            <Button onClick={onNext}>{nextLabel} <ArrowRight size={20} aria-hidden /></Button>
          </>
        ) : (
          <>
            <p className="text-lg font-semibold">
              {heardAll ? "You listened to every line!" : `Lines heard: ${heard.length} of ${lines.length}`}
            </p>
            <Button onClick={finish} disabled={!heardAll}>{finishLabel}</Button>
          </>
        )}
      </Card>
    </div>
  );
}
