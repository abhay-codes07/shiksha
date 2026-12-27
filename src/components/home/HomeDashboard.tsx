"use client";

import { ArrowRight, BookOpen, Flame, Languages } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Art } from "@/components/ui/Art";
import { buttonStyles } from "@/components/ui/Button";
import { CountUp } from "@/components/ui/CountUp";
import { LetterField } from "@/components/ui/LetterField";
import { Mascot } from "@/components/ui/Mascot";
import { ALL_WORDS, TOPICS } from "@/content/topics";
import { useProfile } from "@/hooks/useProfile";
import { useProgress } from "@/hooks/useProgress";
import { getLanguage, htmlLang } from "@/lib/languages";
import { tint } from "@/lib/tint";

const ACTIVITIES = [
  { href: "/learn", title: "Learn words", note: "See it, hear it, say it", emoji: "🔤", color: "#C2500A" },
  { href: "/speak", title: "Speak up", note: "Earn stars with your voice", emoji: "🎤", color: "#5B3DF5" },
  { href: "/story", title: "Story time", note: "A new story every time", emoji: "📖", color: "#0B7A6F" },
  { href: "/buddy", title: "Chat with Mitthu", note: "Talk to your parrot friend", emoji: "🦜", color: "#1F7A3A" },
];

const BOOK_COLOR = "#1E62C4";

export function HomeDashboard() {
  const { profile } = useProfile();
  const { progress } = useProgress();
  const language = getLanguage(profile.learnLanguage);

  const isLearned = (wordId: string) =>
    progress.learnedWords.includes(`${profile.learnLanguage}:${wordId}`);
  const learned = ALL_WORDS.filter((word) => isLearned(word.id)).length;
  const nextTopic =
    TOPICS.find((topic) => topic.words.some((word) => !isLearned(word.id))) ?? TOPICS[0];

  return (
    <div className="flex flex-col gap-4 sm:gap-5">
      <section className="stage relative overflow-hidden rounded-3xl p-6 shadow-lift sm:px-10 sm:py-7">
        <LetterField letters={language.letters} />
        <div className="relative flex items-end justify-between gap-2">
          <div className="relative z-10 animate-rise">
            <p className="text-4xl font-extrabold sm:text-6xl" lang={htmlLang(language.code)}>
              {language.hello}!
            </p>
            <h1 className="mt-2 text-2xl font-bold sm:text-3xl">Hi {profile.name}</h1>
            <p className="mt-1 text-lg text-white/85">Ready to learn {language.name} today?</p>
            <Link href={`/learn/${nextTopic.id}`} className={`mt-5 ${buttonStyles("primary", "lg")}`}>
              {learned > 0 ? "Keep learning" : "Start learning"} <ArrowRight aria-hidden />
            </Link>
          </div>
          <Mascot size={220} className="-ml-8 -mr-4 h-32 w-32 self-center sm:mr-6 sm:h-52 sm:w-52" />
        </div>
      </section>

      <dl className="grid grid-cols-3 divide-x divide-line rounded-3xl bg-white py-3.5 shadow-card ring-1 ring-line/70">
        <Stat label="Words learnt" icon={<Languages size={20} aria-hidden />}>
          <CountUp value={learned} />
          <span className="text-base font-semibold text-ink-soft">/{ALL_WORDS.length}</span>
        </Stat>
        <Stat label="Stories read" icon={<BookOpen size={20} aria-hidden />}>
          <CountUp value={progress.storiesRead} />
        </Stat>
        <Stat label="Day streak" icon={<Flame size={20} aria-hidden />}>
          <CountUp value={progress.streak} />
        </Stat>
      </dl>

      <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
        {ACTIVITIES.map((activity, index) => (
          <Link
            key={activity.href}
            href={activity.href}
            className="group flex flex-col rounded-3xl p-4 transition duration-300 ease-glide animate-rise hover:-translate-y-1 hover:shadow-lift active:scale-[0.97] sm:p-5"
            style={{
              backgroundColor: tint(activity.color),
              animationDelay: `${index * 70}ms`,
            }}
          >
            <Art
              emoji={activity.emoji}
              size={104}
              className="h-20 w-20 self-end transition-transform duration-500 ease-spring group-hover:scale-115 group-hover:-rotate-6 sm:h-26 sm:w-26"
            />
            <span className="mt-4 text-xl leading-tight font-extrabold sm:text-2xl" style={{ color: activity.color }}>
              {activity.title}
            </span>
            <span className="mt-1 leading-snug text-ink-soft">{activity.note}</span>
          </Link>
        ))}
      </div>

      <Link
        href="/book"
        className="group flex items-center gap-4 rounded-3xl p-4 transition duration-300 ease-glide animate-rise hover:-translate-y-1 hover:shadow-lift active:scale-[0.98] sm:gap-6 sm:px-6"
        style={{ backgroundColor: tint(BOOK_COLOR), animationDelay: "280ms" }}
      >
        <Art
          emoji="📷"
          size={104}
          className="h-20 w-20 transition-transform duration-500 ease-spring group-hover:scale-115 group-hover:-rotate-6"
        />
        <span className="flex-1">
          <span className="block text-xl leading-tight font-extrabold sm:text-2xl" style={{ color: BOOK_COLOR }}>
            Snap your textbook
          </span>
          <span className="mt-1 block leading-snug text-ink-soft">
            Take a photo of a page and Mitthu reads it with you
          </span>
        </span>
        <ArrowRight className="shrink-0 text-ink-soft" aria-hidden />
      </Link>
    </div>
  );
}

function Stat({ label, icon, children }: { label: string; icon: ReactNode; children: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-0.5 px-2 text-center">
      <dt className="order-2 flex items-center gap-1.5 text-sm font-medium text-ink-soft sm:text-base">
        <span className="hidden text-accent sm:inline">{icon}</span>
        {label}
      </dt>
      <dd className="text-3xl font-extrabold">{children}</dd>
    </div>
  );
}
