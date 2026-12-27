"use client";

import { useState } from "react";
import { LoadingMascot } from "@/components/motion";
import { ReadAlong } from "@/components/ReadAlong";
import { ErrorNote, Page, tile, TilePicture, TileTitle } from "@/components/ui";
import { STORY_THEMES, type StoryTheme } from "@/content/storyThemes";
import { useProfile, useProgress } from "@/hooks/useStore";
import { errorText, fetchStory } from "@/lib/api";
import type { Story } from "@/types";

type Status = { theme: StoryTheme; story?: Story; error?: string } | null;

/** Pick a theme, then read and listen to a brand-new story in the language being learnt. */
function StoryTime() {
  const { profile } = useProfile();
  const { markStoryRead } = useProgress();
  const [status, setStatus] = useState<Status>(null);

  async function write(theme: StoryTheme) {
    setStatus({ theme });
    try {
      setStatus({ theme, story: await fetchStory(theme.prompt, profile.learnLanguage, profile.homeLanguage) });
    } catch (cause) {
      setStatus({ theme, error: errorText(cause) });
    }
  }

  if (!status) {
    return (
      <div className="flex flex-col gap-5">
        <h1 className="text-3xl font-extrabold sm:text-4xl">What story shall we read?</h1>
        <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
          {STORY_THEMES.map((theme, index) => (
            <button key={theme.id} type="button" onClick={() => write(theme)} {...tile(theme.color, index)}>
              <TilePicture emoji={theme.emoji} />
              <TileTitle color={theme.color}>{theme.title}</TileTitle>
            </button>
          ))}
        </div>
      </div>
    );
  }

  const { theme, story, error } = status;
  if (error) return <ErrorNote message={error} onRetry={() => write(theme)} />;
  if (!story) return <LoadingMascot label="Mitthu is writing a story just for you…" />;
  return (
    <ReadAlong
      title={story.title || theme.title}
      titleIsNative={story.title !== ""}
      lines={story.lines}
      language={profile.learnLanguage}
      emoji={theme.emoji}
      color={theme.color}
      finishLabel="I finished the story"
      finishedTitle="The end!"
      onFinish={markStoryRead}
      nextLabel="Another story"
      onNext={() => setStatus(null)}
    />
  );
}

export default function StoryPage() {
  return <Page><StoryTime /></Page>;
}
