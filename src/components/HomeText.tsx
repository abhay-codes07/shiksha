"use client";

import { uiText } from "@/content/uiText";
import { useProfile } from "@/hooks/useStore";
import { htmlLang } from "@/lib/languages";

/** Gives the words of the screen in the language spoken at home, for places that need plain text. */
export function useHomeText() {
  const { homeLanguage } = useProfile().profile;
  return (english: string) => uiText(english, homeLanguage);
}

/** Words of the screen, written in English in the code and shown in the language spoken at home. */
export function HomeText({ children }: { children: string }) {
  const { homeLanguage } = useProfile().profile;
  const text = uiText(children, homeLanguage);
  return text === children ? text : <span lang={htmlLang(homeLanguage)}>{text}</span>;
}
