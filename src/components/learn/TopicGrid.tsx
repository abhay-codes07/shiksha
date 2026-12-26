"use client";

import { Check } from "lucide-react";
import Link from "next/link";
import { ViewTransition } from "react";
import { tileClass, TilePicture, tileStyle, TileTitle } from "@/components/ui/Tile";
import { TOPICS } from "@/content/topics";
import { useProfile } from "@/hooks/useProfile";
import { useProgress } from "@/hooks/useProgress";

/** Every topic as a big tappable tile, with how many of its words are learnt. */
export function TopicGrid() {
  const { profile } = useProfile();
  const { progress } = useProgress();

  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
      {TOPICS.map((topic, index) => {
        const total = topic.words.length;
        const learned = topic.words.filter((word) =>
          progress.learnedWords.includes(`${profile.learnLanguage}:${word.id}`),
        ).length;

        return (
          <Link
            key={topic.id}
            href={`/learn/${topic.id}`}
            className={tileClass}
            style={tileStyle(topic.color, index)}
          >
            {/* The picture flies from here into the lesson's title. */}
            <ViewTransition name={`topic-${topic.id}`} share="picture" default="none">
              <span className="self-end">
                <TilePicture emoji={topic.emoji} />
              </span>
            </ViewTransition>
            <TileTitle color={topic.color}>{topic.title}</TileTitle>
            <span className="mt-2 flex w-full items-center gap-2 text-sm font-semibold text-ink-soft">
              <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-white">
                <span
                  className="block h-full rounded-full transition-[width] duration-700"
                  style={{ width: `${(learned / total) * 100}%`, backgroundColor: topic.color }}
                />
              </span>
              {learned === total ? (
                <Check size={18} strokeWidth={3} style={{ color: topic.color }} aria-label="All words learnt" />
              ) : (
                <span aria-label={`${learned} of ${total} words learnt`}>
                  {learned}/{total}
                </span>
              )}
            </span>
          </Link>
        );
      })}
    </div>
  );
}
