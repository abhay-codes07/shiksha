"use client";

import { LoaderCircle, Volume2 } from "lucide-react";
import type { Speaker } from "@/hooks/useSpeaker";
import { htmlLang, type LanguageCode } from "@/lib/languages";
import { splitWords } from "@/lib/readAlong";
import { HomeText } from "./HomeText";
import { Button } from "./ui";

/** `word` in this file is the word being said now: -1 while the sound loads, null when not playing. */
type Playing = { word: number | null };

const wave = (seconds: number, delay = 0) => ({ animation: `equalize ${seconds}s ease-in-out ${delay}s infinite alternate` });

/** A speaker that turns into a spinner while a sound loads and moving bars while it plays. */
export function SoundIcon({ word, size = 24 }: Playing & { size?: number }) {
  if (word === null) return <Volume2 size={size} aria-hidden />;
  if (word < 0) return <LoaderCircle size={size} className="animate-spin" aria-hidden />;
  return (
    <span className="flex items-center justify-center gap-[12%]" style={{ width: size, height: size }} aria-hidden>
      {[0.42, 0.3, 0.5, 0.36].map((seconds) => (
        <span key={seconds} className="h-4/5 w-[14%] rounded-full bg-current" style={wave(seconds)} />
      ))}
    </span>
  );
}

/** Text that lights up word by word as Mitthu reads it. */
export function SpokenText({ text, language, word }: Playing & { text: string; language: LanguageCode }) {
  return (
    <span lang={htmlLang(language)}>
      {splitWords(text).map((part, index) => (
        <span key={index}>
          {index > 0 && " "}
          <span
            className={`-mx-0.5 rounded-lg box-decoration-clone px-0.5 transition-colors duration-150 ${
              index === word ? "bg-[#ffd45c] text-ink" : ""
            }`}
          >
            {part}
          </span>
        </span>
      ))}
    </span>
  );
}

type ListenButtonProps = { speaker: Speaker; text: string; language: LanguageCode; label?: string };

export function ListenButton({ speaker, text, language, label = "Listen" }: ListenButtonProps) {
  const word = speaker.wordIn(text);
  return (
    <Button variant="teal" size="lg" onClick={() => speaker.speak(text, language)} aria-pressed={word !== null}>
      <SoundIcon word={word} /> <HomeText>{label}</HomeText>
    </Button>
  );
}

export function TypingDots() {
  return (
    <div
      className="flex gap-1.5 self-start rounded-3xl rounded-bl-md bg-white px-5 py-5 ring-1 ring-line/70 animate-pop"
      role="status"
      aria-label="Mitthu is thinking"
    >
      {[0, 0.15, 0.3].map((delay) => (
        <span key={delay} className="h-2.5 w-2.5 rounded-full bg-ink-soft" style={wave(0.5, delay)} />
      ))}
    </div>
  );
}
