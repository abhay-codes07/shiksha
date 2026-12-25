"use client";

import Link from "next/link";
import { useProfile } from "@/hooks/useProfile";
import { useProgress } from "@/hooks/useProgress";
import { getLanguage } from "@/lib/languages";

export function Header() {
  const { profile } = useProfile();
  const { progress } = useProgress();
  const language = getLanguage(profile.learnLanguage);

  return (
    <header className="flex items-center justify-between gap-3 pt-4">
      <Link href="/" className="font-display text-2xl font-extrabold text-saffron">
        शिक्षा <span className="text-ink">Shiksha</span>
      </Link>
      <div className="flex items-center gap-2 font-display font-bold">
        <span className="rounded-full bg-white px-3 py-1 shadow-sm" title="Day streak">
          🔥 {progress.streak}
        </span>
        <span className="rounded-full bg-white px-3 py-1 shadow-sm" title="Stars">
          ⭐ {progress.stars}
        </span>
        <Link
          href="/me"
          className="rounded-full px-3 py-1 text-white shadow-sm"
          style={{ backgroundColor: language.color }}
          title="My profile"
        >
          {profile.avatar} {language.nativeName}
        </Link>
      </div>
    </header>
  );
}
