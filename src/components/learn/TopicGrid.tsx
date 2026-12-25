"use client";

import Link from "next/link";
import { TOPICS } from "@/content/topics";
import { useProfile } from "@/hooks/useProfile";
import { useProgress } from "@/hooks/useProgress";

/** Every topic as a big tappable tile, with how many of its words are learnt. */
export function TopicGrid() {
  const { profile } = useProfile();
  const { progress } = useProgress();

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
      {TOPICS.map((topic) => {
        const learned = topic.words.filter((word) =>
          progress.learnedWords.includes(`${profile.learnLanguage}:${word.id}`),
        ).length;
        const complete = learned === topic.words.length;

        return (
          <Link
            key={topic.id}
            href={`/learn/${topic.id}`}
            className="flex flex-col items-center gap-2 rounded-3xl p-5 text-center text-white transition-transform hover:-translate-y-1 active:translate-y-1"
            style={{ backgroundColor: topic.color, boxShadow: "0 6px 0 rgb(0 0 0 / 0.18)" }}
          >
            <span className="text-6xl" aria-hidden>
              {topic.emoji}
            </span>
            <span className="font-display text-xl font-extrabold">{topic.title}</span>
            <span className="rounded-full bg-white/25 px-3 py-0.5 text-sm font-bold">
              {complete ? "✅ Done" : `${learned}/${topic.words.length} words`}
            </span>
          </Link>
        );
      })}
    </div>
  );
}
