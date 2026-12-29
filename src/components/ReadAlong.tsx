"use client";

import { ArrowRight, Check, Eye, EyeOff, LoaderCircle, Mic, ShieldCheck, Square } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useSayIt } from "@/hooks/useSayIt";
import { useSpeaker } from "@/hooks/useSpeaker";
import { useProgress } from "@/hooks/useStore";
import { htmlLang, type LanguageCode } from "@/lib/languages";
import type { TranslatedWord } from "@/types";
import { HomeText } from "./HomeText";
import { Confetti } from "./motion";
import { Reading as HowToSay } from "./Reading";
import { SoundIcon, SpokenText } from "./Sound";
import { Art, Button, Card, Stars, tint } from "./ui";

/** How far the child has got: which lines they have heard, the best stars for reading each aloud, and whether they finished. */
export type Reading = { heard: number[]; finished: boolean; read?: Record<number, number> };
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

/** A story line takes longer to read than one word takes to say. */
const READING_SECONDS = 20;

/** A story or book page, line by line. Tap a line to hear it, then read it aloud for stars; meanings can be shown or hidden. */
export function ReadAlong({
  title, titleIsNative, lines, language, emoji, color, reading, onReading, finishLabel, finishedTitle, onFinish, nextLabel, onNext,
}: ReadAlongProps) {
  const speaker = useSpeaker();
  const { addStars } = useProgress();
  const [showMeaning, setShowMeaning] = useState(false);
  const sayIt = useSayIt(language);
  const { heard, finished, read = {} } = reading;
  // A line's stars arrive a moment later, and must be added to whatever has been heard by then.
  const latest = useRef(reading);
  useEffect(() => { latest.current = reading; }, [reading]);
  const heardAll = heard.length === lines.length;

  function playLine(index: number) {
    speaker.speak(lines[index].native, language);
    if (!heard.includes(index)) onReading({ ...reading, heard: [...heard, index] });
  }

  function readLine(index: number) {
    speaker.stop();
    const target = { key: `${language}:line:${lines[index].native}`, word: lines[index], maxSeconds: READING_SECONDS };
    sayIt.record(target, ({ stars }) => {
      const best = latest.current.read ?? {};
      onReading({ ...latest.current, read: { ...best, [index]: Math.max(stars, best[index] ?? 0) } });
    });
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
          <p className="mt-2 text-ink-soft">Tap a line to hear Mitthu read it. Then read it aloud yourself!</p>
        </div>
        <Art emoji={emoji} size={120} className="h-20 w-20 sm:h-30 sm:w-30" />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="flex items-center gap-1.5 text-ink-soft">
          <ShieldCheck size={20} className="shrink-0 text-leaf" aria-hidden /> Meanings are checked twice
        </p>
        <Button variant="outline" className="ml-auto" onClick={() => setShowMeaning(!showMeaning)} aria-pressed={showMeaning}>
          {showMeaning ? <EyeOff size={20} aria-hidden /> : <Eye size={20} aria-hidden />}
          <HomeText>{showMeaning ? "Hide meaning" : "Show meaning"}</HomeText>
        </Button>
      </div>

      <ol className="flex flex-col gap-3">
        {lines.map((line, index) => {
          const word = speaker.wordIn(line.native);
          const active = word !== null;
          const wasHeard = heard.includes(index);
          return (
            <li key={index} className="animate-rise" style={{ animationDelay: `${index * 70}ms` }}>
              <div
                className={`rounded-3xl bg-white transition duration-300 ease-glide ${
                  active ? "scale-[1.015] shadow-lift ring-2 ring-ink" : "ring-1 ring-line hover:shadow-card"
                }`}
              >
                <button
                  type="button"
                  onClick={() => playLine(index)}
                  disabled={sayIt.stream !== null}
                  className="flex w-full items-start gap-4 rounded-3xl p-4 pb-2 text-left sm:p-5 sm:pb-2"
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
                <ReadAloud sayIt={sayIt} lineKey={`${language}:line:${line.native}`} best={read[index]} onStart={() => readLine(index)} />
              </div>
            </li>
          );
        })}
      </ol>

      {speaker.error && <p className="font-semibold text-rose">{speaker.error}</p>}

      <Card className="flex flex-col items-center gap-3 text-center">
        {finished ? (
          <>
            <Stars earned={3} />
            <p className="text-2xl font-extrabold"><HomeText>{finishedTitle}</HomeText></p>
            <Button onClick={onNext}><HomeText>{nextLabel}</HomeText> <ArrowRight size={20} aria-hidden /></Button>
          </>
        ) : (
          <>
            <p className="text-lg font-semibold">
              {heardAll ? "You listened to every line!" : `Lines heard: ${heard.length} of ${lines.length}`}
            </p>
            <Button onClick={finish} disabled={!heardAll}><HomeText>{finishLabel}</HomeText></Button>
          </>
        )}
      </Card>
    </div>
  );
}

type ReadAloudProps = { sayIt: ReturnType<typeof useSayIt>; lineKey: string; best?: number; onStart: () => void };

/** The microphone under a line, and how well the child read it. Only one line can be read at a time. */
function ReadAloud({ sayIt, lineKey, best, onStart }: ReadAloudProps) {
  const mine = sayIt.current === lineKey;
  const recording = mine && sayIt.stream !== null;
  const checking = mine && sayIt.checking;
  const stars = mine && sayIt.said ? sayIt.said.stars : best;
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 pb-4 pl-20 sm:pl-21" aria-live="polite">
      <button
        type="button"
        onClick={recording ? sayIt.stop : onStart}
        disabled={sayIt.checking || (sayIt.stream !== null && !recording)}
        className={`inline-flex min-h-11 items-center gap-2 rounded-full px-4 font-bold transition duration-200 active:scale-95 disabled:opacity-40 ${
          recording ? "bg-rose text-white" : "bg-grape/10 text-grape hover:bg-grape/20"
        }`}
      >
        {checking ? <LoaderCircle size={20} className="animate-spin" aria-hidden />
          : recording ? <Square size={18} className="fill-current" aria-hidden />
          : <Mic size={20} aria-hidden />}
        <HomeText>{checking ? "Listening to you…" : recording ? "Tap when done" : "Read it aloud"}</HomeText>
      </button>
      {stars !== undefined && !recording && !checking && <Stars earned={stars} size={28} />}
      {mine && sayIt.said && <p className="basis-full font-semibold"><HomeText>{sayIt.said.message}</HomeText></p>}
      {mine && sayIt.error && <p className="basis-full font-semibold text-rose">{sayIt.error}</p>}
    </div>
  );
}
