"use client";

import type { ReactNode } from "react";
import { Onboarding } from "@/components/onboarding/Onboarding";
import { useProfile } from "@/hooks/useProfile";
import { Header } from "./Header";
import { NavBar } from "./NavBar";

/**
 * Wraps every page. Until a child has picked a name and a language we show
 * onboarding instead of the page, so no screen has to handle "no profile yet".
 */
export function AppShell({ children }: { children: ReactNode }) {
  const { profile, loaded } = useProfile();

  if (!loaded) return null;
  if (!profile.ready) return <Onboarding />;

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-3xl flex-col px-4 pb-28">
      <Header />
      <main className="flex-1 py-4">{children}</main>
      <NavBar />
    </div>
  );
}
