"use client";

import { useState } from "react";
import { ReadAlong } from "@/components/practice/ReadAlong";
import { ErrorNote } from "@/components/ui/ErrorNote";
import { LoadingMascot } from "@/components/ui/LoadingMascot";
import { tileClass, TilePicture, tileStyle, TileTitle } from "@/components/ui/Tile";
import { STORY_THEMES, type StoryTheme } from "@/content/storyThemes";
import { useProfile } from "@/hooks/useProfile";
import { useProgress } from "@/hooks/useProgress";
import { fetchStory } from "@/lib/api";
import type { Story } from "@/types";

type Status =
  | { step: "pick" }
  | { step: "writing"; theme: StoryTheme }
  | { step: "reading"; theme: StoryTheme; story: Story }
  | { step: "error"; theme: StoryTheme; message: string };

/** Pick a theme, then read and listen to a brand-new story in the language being learnt. */
export function StoryTime() {
  const { profile } = useProfile();
  const { markStoryRead } = useProgress();
  const [status, setStatus] = useState<Status>({ step: "pick" });

  async function writeStory(theme: StoryTheme) {
    setStatus({ step: "writing", theme });
    try {
      const story = await fetchStory(theme.prompt, profile.learnLanguage, profile.homeLanguage);
      setStatus({ step: "reading", theme, story });
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : "Something went wrong.";
      setStatus({ step: "error", theme, message });
    }
  }

  if (status.step === "writing") {
    return <LoadingMascot label="Mitthu is writing a story just for you…" />;
  }
  if (status.step === "error") {
    return <ErrorNote message={status.message} onRetry={() => writeStory(status.theme)} />;
  }
  if (status.step === "reading") {
    return (
      <ReadAlong
        title={status.story.title || status.theme.title}
        titleIsNative={status.story.title !== ""}
        lines={status.story.lines}
        language={profile.learnLanguage}
        emoji={status.theme.emoji}
        color={status.theme.color}
        finishLabel="I finished the story"
        finishedTitle="The end!"
        onFinish={markStoryRead}
        nextLabel="Another story"
        onNext={() => setStatus({ step: "pick" })}
      />
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <h1 className="text-3xl font-extrabold sm:text-4xl">What story shall we read?</h1>
      <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
        {STORY_THEMES.map((theme, index) => (
          <button
            key={theme.id}
            type="button"
            onClick={() => writeStory(theme)}
            className={tileClass}
            style={tileStyle(theme.color, index)}
          >
            <TilePicture emoji={theme.emoji} />
            <TileTitle color={theme.color}>{theme.title}</TileTitle>
          </button>
        ))}
      </div>
    </div>
  );
}
