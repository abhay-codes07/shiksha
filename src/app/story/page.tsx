"use client";

import { useState } from "react";
import { BookLink } from "@/components/BookLink";
import { HomeText } from "@/components/HomeText";
import { LoadingMascot } from "@/components/motion";
import { NOT_STARTED, ReadAlong, type Reading } from "@/components/ReadAlong";
import { DoneBadge, ErrorNote, Page, tile, TilePicture, TileTitle } from "@/components/ui";
import { STORY_THEMES, type StoryTheme } from "@/content/storyThemes";
import { useProfile, useProgress, useSaved } from "@/hooks/useStore";
import { errorText, fetchStory } from "@/lib/api";
import type { Story } from "@/types";

type OpenStory = { themeId: string; story: Story; reading: Reading } | null;

/** Pick a theme, then read and listen to a brand-new story in the language being learnt. */
function StoryTime() {
  const { profile } = useProfile();
  const { markStoryRead, markDone, isDone } = useProgress();
  const { learnLanguage, homeLanguage } = profile;
  // The open story is saved, so a refresh does not lose it.
  const [open, setOpen] = useSaved<OpenStory>(`story.${learnLanguage}.${homeLanguage}`, null);
  const [writing, setWriting] = useState<{ theme: StoryTheme; error?: string } | null>(null);

  async function write(theme: StoryTheme) {
    setWriting({ theme });
    try {
      setOpen({ themeId: theme.id, story: await fetchStory(theme.prompt, learnLanguage, homeLanguage), reading: NOT_STARTED });
      setWriting(null);
    } catch (cause) {
      setWriting({ theme, error: errorText(cause) });
    }
  }

  if (writing?.error) return <ErrorNote message={writing.error} onRetry={() => write(writing.theme)} />;
  if (writing) return <LoadingMascot label="Mitthu is writing a story just for you…" />;

  const theme = STORY_THEMES.find(({ id }) => id === open?.themeId);
  if (!open || !theme) {
    return (
      <div className="flex flex-col gap-5">
        <h1 className="text-3xl font-extrabold sm:text-4xl"><HomeText>What story shall we read?</HomeText></h1>
        <BookLink />
        <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
          {STORY_THEMES.map((theme, index) => (
            <button key={theme.id} type="button" onClick={() => write(theme)} {...tile(theme.color, index)}>
              {isDone(`story:${theme.id}`) && <DoneBadge />}
              <TilePicture emoji={theme.emoji} />
              <TileTitle color={theme.color}>{theme.title}</TileTitle>
            </button>
          ))}
        </div>
      </div>
    );
  }

  const { story, reading } = open;
  return (
    <ReadAlong
      title={story.title || theme.title}
      titleIsNative={story.title !== ""}
      lines={story.lines}
      language={learnLanguage}
      emoji={theme.emoji}
      color={theme.color}
      reading={reading}
      onReading={(next) => setOpen({ ...open, reading: next })}
      finishLabel="I finished the story"
      finishedTitle="The end!"
      onFinish={() => {
        markStoryRead();
        markDone(`story:${theme.id}`);
      }}
      nextLabel="Another story"
      onNext={() => setOpen(null)}
    />
  );
}

export default function StoryPage() {
  return <Page><StoryTime /></Page>;
}
