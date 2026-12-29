"use client";

import { BookOpen, Flame, House, MessageCircle, Mic, Shapes, Star } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { CSSProperties, ReactNode } from "react";
import { useProfile, useProgress } from "@/hooks/useStore";
import { getLanguage, htmlLang } from "@/lib/languages";
import { HomeText } from "./HomeText";
import { CountUp } from "./motion";
import { Onboarding } from "./Onboarding";
import { Art } from "./ui";

/**
 * Wraps every page. Until a child has picked a name and a language it shows onboarding instead, so no
 * screen has to handle "no profile yet". It also sets `--accent`, the colour of the language being learnt.
 */
export function AppShell({ children }: { children: ReactNode }) {
  const { profile, loaded } = useProfile();
  if (!loaded) return null;
  if (!profile.ready) return <Onboarding />;
  return (
    <div
      className="mx-auto flex min-h-dvh w-full max-w-5xl flex-col overflow-x-clip px-4 pb-32 sm:px-6"
      style={{ "--accent": getLanguage(profile.learnLanguage).color } as CSSProperties}
    >
      <Header />
      <main className="flex-1 pt-3 pb-4 sm:pt-5">{children}</main>
      <NavBar />
    </div>
  );
}

function Header() {
  const { profile } = useProfile();
  const { progress } = useProgress();
  const language = getLanguage(profile.learnLanguage);
  return (
    <header className="flex items-center justify-between gap-3 pt-4" style={{ viewTransitionName: "site-header" }}>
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
          <span className="shrink-0 rounded-full bg-white p-1"><Art emoji={profile.avatar} size={26} /></span>
          <span lang={htmlLang(language.code)}>{language.nativeName}</span>
        </Link>
      </div>
    </header>
  );
}

function Counter({ label, value, children }: { label: string; value: number; children: ReactNode }) {
  return (
    <span className="flex min-h-11 items-center gap-1.5 rounded-full bg-white px-3 ring-1 ring-line" title={label}>
      {/* A new key replays the little bounce each time the number changes. */}
      <span key={value} className="animate-pop">{children}</span>
      <span className="sr-only">{label}:</span>
      <CountUp value={value} />
    </span>
  );
}

const LINKS = [
  { href: "/", label: "Home", Icon: House },
  { href: "/learn", label: "Words", Icon: Shapes },
  { href: "/speak", label: "Speak", Icon: Mic },
  { href: "/story", label: "Story", Icon: BookOpen },
  { href: "/buddy", label: "Buddy", Icon: MessageCircle },
];

function NavBar() {
  const pathname = usePathname();
  const current = LINKS.findIndex(({ href }) => (href === "/" ? pathname === "/" : pathname.startsWith(href)));
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 mx-auto w-[min(94%,30rem)] rounded-3xl bg-ink p-1.5 shadow-lift"
      style={{ viewTransitionName: "site-dock" }}
    >
      <div className="relative grid grid-cols-5">
        {current >= 0 && (
          <span
            className="absolute inset-y-0 left-0 w-1/5 rounded-[1.1rem] bg-white transition-transform duration-500 ease-spring"
            style={{ transform: `translateX(${current * 100}%)` }}
            aria-hidden
          />
        )}
        {LINKS.map(({ href, label, Icon }, index) => (
          <Link
            key={href}
            href={href}
            aria-current={index === current ? "page" : undefined}
            className={`relative flex min-h-15 flex-col items-center justify-center gap-0.5 rounded-[1.1rem] text-sm font-semibold transition duration-300 active:scale-90 ${
              index === current ? "text-ink" : "text-white/75 hover:text-white"
            }`}
          >
            <Icon size={24} strokeWidth={index === current ? 2.6 : 2} aria-hidden />
            <HomeText>{label}</HomeText>
          </Link>
        ))}
      </div>
    </nav>
  );
}
