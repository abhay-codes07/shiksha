"use client";

import { ArrowRight, BookOpen, Flame, Languages } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { BookLink } from "@/components/BookLink";
import { HomeText } from "@/components/HomeText";
import { WideLink } from "@/components/WideLink";
import { CountUp, LetterField, Mascot } from "@/components/motion";
import { Art, buttonStyles, Page, tint } from "@/components/ui";
import { ALL_WORDS, TOPICS } from "@/content/topics";
import { useProfile, useProgress } from "@/hooks/useStore";
import { getLanguage, htmlLang } from "@/lib/languages";

const ACTIVITIES = [
  { href: "/learn", title: "Learn words", note: "See it, hear it, say it", emoji: "🔤", color: "#C2500A" },
  { href: "/speak", title: "Speak up", note: "Earn stars with your voice", emoji: "🎤", color: "#5B3DF5" },
  { href: "/story", title: "Story time", note: "A new story every time", emoji: "📖", color: "#0B7A6F" },
  { href: "/buddy", title: "Chat with Mitthu", note: "Talk to your parrot friend", emoji: "🦜", color: "#1F7A3A" },
];

export default function HomePage() {
  const { profile } = useProfile();
  const { progress, isLearned, isDone } = useProgress();
  const language = getLanguage(profile.learnLanguage);
  const learned = ALL_WORDS.filter((word) => isLearned(word.id)).length;
  // First a lesson not finished yet, then one with words still to say well.
  const unlearned = TOPICS.filter((topic) => topic.words.some((word) => !isLearned(word.id)));
  const nextTopic = unlearned.find((topic) => !isDone(`lesson:${topic.id}`)) ?? unlearned[0] ?? TOPICS[0];
  const started = learned > 0 || TOPICS.some((topic) => isDone(`lesson:${topic.id}`));

  return (
    <Page>
      <div className="flex flex-col gap-4 sm:gap-5">
        <section className="stage relative overflow-hidden rounded-3xl p-6 shadow-lift sm:px-10 sm:py-7">
          <LetterField letters={language.letters} />
          <div className="relative flex items-end justify-between gap-2">
            <div className="relative z-10 animate-rise">
              <p className="text-4xl font-extrabold sm:text-6xl" lang={htmlLang(language.code)}>{language.hello}!</p>
              <h1 className="mt-2 text-2xl font-bold sm:text-3xl">Hi {profile.name}</h1>
              <p className="mt-1 text-lg text-white/85">Ready to learn {language.name} today?</p>
              <Link href={`/learn/${nextTopic.id}`} className={`mt-5 ${buttonStyles({ size: "lg" })}`}>
                <HomeText>{started ? "Keep learning" : "Start learning"}</HomeText> <ArrowRight aria-hidden />
              </Link>
            </div>
            <Mascot size={220} className="-ml-8 -mr-4 h-32 w-32 self-center sm:mr-6 sm:h-52 sm:w-52" />
          </div>
        </section>

        <dl className="grid grid-cols-3 divide-x divide-line rounded-3xl bg-white py-3.5 shadow-card ring-1 ring-line/70">
          <Stat label="Words learnt" icon={<Languages size={20} aria-hidden />} value={learned}>
            <span className="text-base font-semibold text-ink-soft">/{ALL_WORDS.length}</span>
          </Stat>
          <Stat label="Stories read" icon={<BookOpen size={20} aria-hidden />} value={progress.storiesRead} />
          <Stat label="Day streak" icon={<Flame size={20} aria-hidden />} value={progress.streak} />
        </dl>

        <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {ACTIVITIES.map(({ href, title, note, emoji, color }, index) => (
            <Link
              key={href}
              href={href}
              className="group flex flex-col rounded-3xl p-4 transition duration-300 ease-glide animate-rise hover:-translate-y-1 hover:shadow-lift active:scale-[0.97] sm:p-5"
              style={{ backgroundColor: tint(color), animationDelay: `${index * 70}ms` }}
            >
              <Art
                emoji={emoji}
                size={104}
                className="h-20 w-20 self-end transition-transform duration-500 ease-spring group-hover:scale-115 group-hover:-rotate-6 sm:h-26 sm:w-26"
              />
              <span className="mt-4 text-xl leading-tight font-extrabold sm:text-2xl" style={{ color }}><HomeText>{title}</HomeText></span>
              <span className="mt-1 leading-snug text-ink-soft"><HomeText>{note}</HomeText></span>
            </Link>
          ))}
        </div>

        <WideLink href="/remember" emoji="🙈" title="Mitthu forgot!" note="Teach him five words you know" color="#8B2FC9" delay={280} />
        <BookLink delay={340} />
        <WideLink href="/family" emoji="❤️" title="Send to family" note="Make a card with a word you can say" color="#C7295F" delay={400} />
      </div>
    </Page>
  );
}

function Stat({ label, icon, value, children }: { label: string; icon: ReactNode; value: number; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-0.5 px-2 text-center">
      <dt className="order-2 flex items-center gap-1.5 text-sm font-medium text-ink-soft sm:text-base">
        <span className="hidden text-accent sm:inline">{icon}</span>
        <HomeText>{label}</HomeText>
      </dt>
      <dd className="text-3xl font-extrabold"><CountUp value={value} />{children}</dd>
    </div>
  );
}
