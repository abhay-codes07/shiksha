"use client";

import { Flame, Star } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Art } from "@/components/ui/Art";
import { CountUp } from "@/components/ui/CountUp";
import { useProfile } from "@/hooks/useProfile";
import { useProgress } from "@/hooks/useProgress";
import { getLanguage, htmlLang } from "@/lib/languages";

export function Header() {
  const { profile } = useProfile();
  const { progress } = useProgress();
  const language = getLanguage(profile.learnLanguage);

  return (
    <header
      className="flex items-center justify-between gap-3 pt-4"
      style={{ viewTransitionName: "site-header" }}
    >
      <Link href="/" className="flex items-baseline gap-2 rounded-lg text-2xl font-extrabold">
        <span lang="hi" className="text-accent">शिक्षा</span>
        <span className="hidden tracking-tight sm:inline">Shiksha</span>
      </Link>
      <div className="flex items-center gap-1.5 font-bold sm:gap-2">
        <Counter label="Day streak" value={progress.streak}>
          <Flame size={18} className="fill-[#ff8a1f] text-[#d9480f]" aria-hidden />
        </Counter>
        <Counter label="Stars" value={progress.stars}>
          <Star size={18} className="fill-[#ffc83d] text-[#c98a00]" aria-hidden />
        </Counter>
        <Link
          href="/me"
          aria-label={`My profile. Learning ${language.name}`}
          className="flex min-h-11 items-center gap-2 rounded-full bg-accent py-1 pr-3.5 pl-1.5 text-white transition duration-200 hover:brightness-110 active:scale-95"
        >
          <span className="shrink-0 rounded-full bg-white p-1">
            <Art emoji={profile.avatar} size={26} />
          </span>
          <span lang={htmlLang(language.code)}>{language.nativeName}</span>
        </Link>
      </div>
    </header>
  );
}

function Counter({ label, value, children }: { label: string; value: number; children: ReactNode }) {
  return (
    <span
      className="flex min-h-11 items-center gap-1.5 rounded-full bg-white px-3 ring-1 ring-line"
      title={label}
    >
      {/* A new key replays the little bounce each time the number changes. */}
      <span key={value} className="animate-pop">
        {children}
      </span>
      <span className="sr-only">{label}:</span>
      <CountUp value={value} />
    </span>
  );
}
