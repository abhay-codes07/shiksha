"use client";

import { Check } from "lucide-react";
import Link from "next/link";
import { ViewTransition } from "react";
import { HomeText } from "@/components/HomeText";
import { DoneBadge, Page, tile, TilePicture, TileTitle } from "@/components/ui";
import { TOPICS } from "@/content/topics";
import { useProgress } from "@/hooks/useStore";

/** Every topic as a big tappable tile, with how many of its words are learnt. */
export default function LearnPage() {
  const { isLearned, isDone } = useProgress();
  return (
    <Page>
      <div className="flex flex-col gap-5">
        <h1 className="text-3xl font-extrabold sm:text-4xl"><HomeText>Pick a topic</HomeText></h1>
        <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {TOPICS.map(({ id, title, emoji, color, words }, index) => {
            const learned = words.filter((word) => isLearned(word.id)).length;
            return (
              <Link key={id} href={`/learn/${id}`} {...tile(color, index)}>
                {isDone(`lesson:${id}`) && <DoneBadge />}
                {/* The picture flies from here into the lesson's title. */}
                <ViewTransition name={`topic-${id}`} share="picture" default="none">
                  <span className="self-end"><TilePicture emoji={emoji} /></span>
                </ViewTransition>
                <TileTitle color={color}>{title}</TileTitle>
                <span className="mt-2 flex w-full items-center gap-2 text-sm font-semibold text-ink-soft">
                  <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-white">
                    <span
                      className="block h-full rounded-full transition-[width] duration-700"
                      style={{ width: `${(learned / words.length) * 100}%`, backgroundColor: color }}
                    />
                  </span>
                  {learned === words.length ? (
                    <Check size={18} strokeWidth={3} style={{ color }} aria-label="All words learnt" />
                  ) : (
                    <span aria-label={`${learned} of ${words.length} words learnt`}>{learned}/{words.length}</span>
                  )}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </Page>
  );
}
