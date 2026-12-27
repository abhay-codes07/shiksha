"use client";

import type { CSSProperties, ReactNode } from "react";
import { Onboarding } from "@/components/onboarding/Onboarding";
import { useProfile } from "@/hooks/useProfile";
import { getLanguage } from "@/lib/languages";
import { Header } from "./Header";
import { NavBar } from "./NavBar";

/**
 * Wraps every page. Until a child has picked a name and a language we show
 * onboarding instead of the page, so no screen has to handle "no profile yet".
 * It also sets `--accent`, the colour of the language being learnt, for the whole app.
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
