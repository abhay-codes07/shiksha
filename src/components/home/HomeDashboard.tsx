"use client";

import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { Mascot } from "@/components/ui/Mascot";
import { ALL_WORDS } from "@/content/topics";
import { useProfile } from "@/hooks/useProfile";
import { useProgress } from "@/hooks/useProgress";
import { getLanguage } from "@/lib/languages";

const ACTIVITIES = [
  { href: "/learn", title: "Learn words", note: "See it, hear it, say it", emoji: "🔤", color: "#FF8A1F" },
  { href: "/speak", title: "Speak up", note: "Earn stars with your voice", emoji: "🎤", color: "#7C5CFC" },
  { href: "/story", title: "Story time", note: "A new story every time", emoji: "📖", color: "#12B5A6" },
  { href: "/buddy", title: "Chat with Mitthu", note: "Talk to your parrot friend", emoji: "🦜", color: "#FF5C8A" },
];

export function HomeDashboard() {
  const { profile } = useProfile();
  const { progress } = useProgress();
  const language = getLanguage(profile.learnLanguage);

  const learned = progress.learnedWords.filter((key) =>
    key.startsWith(`${profile.learnLanguage}:`),
  ).length;

  return (
    <div className="flex flex-col gap-5">
      <Card className="flex items-center gap-4">
        <Mascot size={110} className="shrink-0 animate-float" />
        <div>
          <p className="font-display text-xl font-bold" style={{ color: language.color }}>
            {language.hello}!
          </p>
          <h1 className="text-3xl font-extrabold">
            Hi {profile.name} {profile.avatar}
          </h1>
          <p className="text-ink-soft">
            Ready to learn {language.name} ({language.nativeName}) today?
          </p>
        </div>
      </Card>

      <div className="grid grid-cols-3 gap-3 text-center">
        <Stat emoji="📚" value={`${learned}/${ALL_WORDS.length}`} label="Words learnt" />
        <Stat emoji="📖" value={progress.storiesRead} label="Stories read" />
        <Stat emoji="🔥" value={progress.streak} label="Day streak" />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {ACTIVITIES.map((activity) => (
          <Link
            key={activity.href}
            href={activity.href}
            className="flex items-center gap-4 rounded-3xl p-5 text-white transition-transform hover:-translate-y-1 active:translate-y-1"
            style={{ backgroundColor: activity.color, boxShadow: "0 6px 0 rgb(0 0 0 / 0.18)" }}
          >
            <span className="text-6xl" aria-hidden>
              {activity.emoji}
            </span>
            <span>
              <span className="block font-display text-2xl font-extrabold">{activity.title}</span>
              <span className="font-semibold opacity-90">{activity.note}</span>
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}

function Stat({ emoji, value, label }: { emoji: string; value: string | number; label: string }) {
  return (
    <div className="rounded-3xl border-2 border-line bg-white p-3">
      <p className="text-3xl" aria-hidden>
        {emoji}
      </p>
      <p className="font-display text-2xl font-extrabold">{value}</p>
      <p className="text-sm font-semibold text-ink-soft">{label}</p>
    </div>
  );
}
