"use client";

import { ArrowRight, Check, Eye, EyeOff, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { Art } from "@/components/ui/Art";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Confetti } from "@/components/ui/Confetti";
import { Stars } from "@/components/ui/Stars";
import { useProgress } from "@/hooks/useProgress";
import { useSpeaker } from "@/hooks/useSpeaker";
import { htmlLang, type LanguageCode } from "@/lib/languages";
import { tint } from "@/lib/tint";
import type { StoryLine } from "@/types";
import { SoundIcon } from "./SoundIcon";
import { SpokenText } from "./SpokenText";

const STARS_FOR_READING = 3;

type ReadAlongProps = {
  title: string;
  /** False when the title is in English rather than the language being learnt. */
  titleIsNative?: boolean;
  lines: StoryLine[];
  language: LanguageCode;
  emoji: string;
  color: string;
  finishLabel: string;
  finishedTitle: string;
  /** Counts the reading as done, once. */
  onFinish?: () => void;
  nextLabel: string;
  onNext: () => void;
};

/** A story or book page, line by line. Tap a line to hear it; meanings can be shown or hidden. */
export function ReadAlong({
  title,
  titleIsNative = true,
  lines,
  language,
  emoji,
  color,
  finishLabel,
  finishedTitle,
  onFinish,
  nextLabel,
  onNext,
}: ReadAlongProps) {
  const speaker = useSpeaker();
  const { addStars } = useProgress();
  const [showMeaning, setShowMeaning] = useState(false);
  const [heard, setHeard] = useState<number[]>([]);
  const [finished, setFinished] = useState(false);

  const heardAll = heard.length === lines.length;

  function playLine(index: number) {
    speaker.speak(lines[index].native, language);
    if (!heard.includes(index)) setHeard([...heard, index]);
  }

  function finish() {
    setFinished(true);
    addStars(STARS_FOR_READING);
    onFinish?.();
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-4 animate-rise">
      {finished && <Confetti />}

      <div
        className="flex items-center gap-4 rounded-3xl p-5 sm:p-7"
        style={{ backgroundColor: tint(color) }}
      >
        <div className="flex-1">
          <h1
            className="text-3xl font-extrabold sm:text-4xl"
            style={{ color }}
            lang={titleIsNative ? htmlLang(language) : undefined}
          >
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
        <Button
          variant="outline"
          className="ml-auto"
          onClick={() => setShowMeaning(!showMeaning)}
          aria-pressed={showMeaning}
        >
          {showMeaning ? <EyeOff size={20} aria-hidden /> : <Eye size={20} aria-hidden />}
          {showMeaning ? "Hide meaning" : "Show meaning"}
        </Button>
      </div>

      <ol className="flex flex-col gap-3">
        {lines.map((line, index) => {
          const active = speaker.speaking === line.native;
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
                  {wasHeard && !active ? (
                    <Check size={24} strokeWidth={3} aria-hidden />
                  ) : (
                    <SoundIcon active={active} sounding={speaker.spokenWord >= 0} />
                  )}
                </span>
                <span>
                  <span className="block text-2xl leading-snug font-bold sm:text-[1.7rem]">
                    <SpokenText
                      text={line.native}
                      language={language}
                      spokenWord={active ? speaker.spokenWord : -1}
                    />
                  </span>
                  <span className="mt-1 block text-ink-soft">{line.roman}</span>
                  {showMeaning &&
                    (line.meaning ? (
                      <span className="mt-1 block text-lg font-medium animate-rise">{line.meaning}</span>
                    ) : (
                      <span className="mt-1 block text-ink-soft italic animate-rise">
                        Mitthu is not sure what this one means. Ask a grown-up!
                      </span>
                    ))}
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
            <Stars earned={STARS_FOR_READING} />
            <p className="text-2xl font-extrabold">{finishedTitle}</p>
            <Button onClick={onNext}>
              {nextLabel} <ArrowRight size={20} aria-hidden />
            </Button>
          </>
        ) : (
          <>
            <p className="text-lg font-semibold">
              {heardAll ? "You listened to every line!" : `Lines heard: ${heard.length} of ${lines.length}`}
            </p>
            <Button onClick={finish} disabled={!heardAll}>
              {finishLabel}
            </Button>
          </>
        )}
      </Card>
    </div>
  );
}
