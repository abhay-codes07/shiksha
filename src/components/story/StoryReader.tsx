"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Confetti } from "@/components/ui/Confetti";
import { useProgress } from "@/hooks/useProgress";
import { useSpeaker } from "@/hooks/useSpeaker";
import type { LanguageCode } from "@/lib/languages";
import type { Story } from "@/types";

const STARS_PER_STORY = 3;

type StoryReaderProps = {
  story: Story;
  language: LanguageCode;
  accent: string;
  onNewStory: () => void;
};

/** Shows a story line by line. Tap a line to hear it; meanings can be shown or hidden. */
export function StoryReader({ story, language, accent, onNewStory }: StoryReaderProps) {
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
    <div className="flex flex-col gap-4">
      {finished && <Confetti />}

      <div className="flex items-center justify-between gap-3">
        <h1 className="text-3xl font-extrabold" style={{ color: accent }} lang={language}>
          {story.title}
        </h1>
        <Button variant="white" onClick={() => setShowMeaning(!showMeaning)} aria-pressed={showMeaning}>
          {showMeaning ? "Hide meaning" : "Show meaning"}
        </Button>
      </div>

      <p className="text-ink-soft">Tap each line to hear Mitthu read it.</p>

      <ol className="flex flex-col gap-3">
        {story.lines.map((line, index) => {
          const playing = speaker.speaking === line.native;
          return (
            <li key={index}>
              <button
                type="button"
                onClick={() => playLine(index)}
                className={`w-full rounded-3xl border-2 bg-white p-4 text-left transition-transform hover:-translate-y-0.5 ${
                  playing ? "border-ink" : heard.includes(index) ? "border-leaf" : "border-line"
                }`}
              >
                <span className="flex items-start gap-3">
                  <span className={`text-2xl ${playing ? "animate-wiggle" : ""}`} aria-hidden>
                    {playing ? "🔊" : heard.includes(index) ? "✅" : "🔈"}
                  </span>
                  <span>
                    <span className="block font-display text-2xl font-bold" lang={language}>
                      {line.native}
                    </span>
                    <span className="block text-ink-soft">{line.roman}</span>
                    {showMeaning && <span className="mt-1 block">{line.meaning}</span>}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      {speaker.error && <p className="font-semibold text-rose-dark">{speaker.error}</p>}

      <Card className="flex flex-col items-center gap-3 text-center">
        {finished ? (
          <>
            <p className="font-display text-2xl font-extrabold">The end! You earned ⭐⭐⭐</p>
            <Button onClick={onNewStory}>Another story 📚</Button>
          </>
        ) : (
          <>
            <p className="font-display text-lg font-bold">
              {heardAll ? "You listened to the whole story!" : `Lines heard: ${heard.length}/${story.lines.length}`}
            </p>
            <Button variant="sun" onClick={finish} disabled={!heardAll}>
              I finished the story 🎉
            </Button>
          </>
        )}
      </Card>
    </div>
  );
}
