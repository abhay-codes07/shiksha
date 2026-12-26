"use client";

import { ArrowRight, Check, Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { SoundIcon } from "@/components/practice/SoundIcon";
import { SpokenText } from "@/components/practice/SpokenText";
import { Art } from "@/components/ui/Art";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Confetti } from "@/components/ui/Confetti";
import { Stars } from "@/components/ui/Stars";
import type { StoryTheme } from "@/content/storyThemes";
import { useProgress } from "@/hooks/useProgress";
import { useSpeaker } from "@/hooks/useSpeaker";
import { htmlLang, type LanguageCode } from "@/lib/languages";
import { tint } from "@/lib/tint";
import type { Story } from "@/types";

const STARS_PER_STORY = 3;

type StoryReaderProps = {
  story: Story;
  language: LanguageCode;
  theme: StoryTheme;
  onNewStory: () => void;
};

/** Shows a story line by line. Tap a line to hear it; meanings can be shown or hidden. */
export function StoryReader({ story, language, theme, onNewStory }: StoryReaderProps) {
  const speaker = useSpeaker();
  const { addStars, markStoryRead } = useProgress();
  const [showMeaning, setShowMeaning] = useState(false);
  const [heard, setHeard] = useState<number[]>([]);
  const [finished, setFinished] = useState(false);

  const heardAll = heard.length === story.lines.length;

  function playLine(index: number) {
    speaker.speak(story.lines[index].native, language);
    if (!heard.includes(index)) setHeard([...heard, index]);
  }

  function finish() {
    setFinished(true);
    addStars(STARS_PER_STORY);
    markStoryRead();
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-4 animate-rise">
      {finished && <Confetti />}

      <div
        className="flex items-center gap-4 rounded-3xl p-5 sm:p-7"
        style={{ backgroundColor: tint(theme.color) }}
      >
        <div className="flex-1">
          <h1 className="text-3xl font-extrabold sm:text-4xl" style={{ color: theme.color }} lang={htmlLang(language)}>
            {story.title}
          </h1>
          <p className="mt-2 text-ink-soft">Tap a line and follow the words as Mitthu reads.</p>
        </div>
        <Art emoji={theme.emoji} size={120} className="h-20 w-20 sm:h-30 sm:w-30" />
      </div>

      <Button
        variant="outline"
        className="self-end"
        onClick={() => setShowMeaning(!showMeaning)}
        aria-pressed={showMeaning}
      >
        {showMeaning ? <EyeOff size={20} aria-hidden /> : <Eye size={20} aria-hidden />}
        {showMeaning ? "Hide meaning" : "Show meaning"}
      </Button>

      <ol className="flex flex-col gap-3">
        {story.lines.map((line, index) => {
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
                  {showMeaning && <span className="mt-1 block text-lg font-medium animate-rise">{line.meaning}</span>}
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
            <Stars earned={STARS_PER_STORY} />
            <p className="text-2xl font-extrabold">The end!</p>
            <Button onClick={onNewStory}>
              Another story <ArrowRight size={20} aria-hidden />
            </Button>
          </>
        ) : (
          <>
            <p className="text-lg font-semibold">
              {heardAll ? "You listened to the whole story!" : `Lines heard: ${heard.length} of ${story.lines.length}`}
            </p>
            <Button onClick={finish} disabled={!heardAll}>
              I finished the story
            </Button>
          </>
        )}
      </Card>
    </div>
  );
}
