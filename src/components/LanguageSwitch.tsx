"use client";

import { Plus } from "lucide-react";
import Link from "next/link";
import { useProfile } from "@/hooks/useStore";
import { getLanguage, htmlLang } from "@/lib/languages";

/** The languages the child is learning, one tap apart. Each keeps its own words, lessons and chats. */
export function LanguageSwitch() {
  const { profile, saveProfile } = useProfile();
  return (
    <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Language to learn now">
      {profile.learnLanguages.map((code) => {
        const { color, name, nativeName } = getLanguage(code);
        const current = code === profile.learnLanguage;
        return (
          <button
            key={code}
            type="button"
            aria-pressed={current}
            aria-label={name}
            onClick={() => saveProfile({ ...profile, learnLanguage: code })}
            style={current ? { backgroundColor: color, color: "#fff" } : { color }}
            className={`min-h-11 rounded-full px-4 font-bold transition duration-200 active:scale-95 ${current ? "" : "bg-white ring-1 ring-line hover:ring-current"}`}
          >
            <span lang={htmlLang(code)}>{nativeName}</span>
          </button>
        );
      })}
      <Link
        href="/me#learning"
        className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-4 font-bold text-ink-soft ring-1 ring-line transition duration-200 hover:text-ink active:scale-95"
      >
        <Plus size={18} strokeWidth={3} aria-hidden /> Add a language
      </Link>
    </div>
  );
}
