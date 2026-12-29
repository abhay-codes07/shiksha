"use client";

import { uiText } from "@/content/uiText";
import { useProfile } from "@/hooks/useStore";
import { htmlLang } from "@/lib/languages";

/** Gives what Mitthu says in the language spoken at home, for places that need plain text. */
export function useHomeText() {
  const { homeLanguage } = useProfile().profile;
  return (english: string) => uiText(english, homeLanguage);
}

/** Something Mitthu says while teaching, written in English in the code and shown in the language spoken at home. Not for menus and buttons. */
export function HomeText({ children }: { children: string }) {
  const { homeLanguage } = useProfile().profile;
  const text = uiText(children, homeLanguage);
  return text === children ? text : <span lang={htmlLang(homeLanguage)}>{text}</span>;
}
