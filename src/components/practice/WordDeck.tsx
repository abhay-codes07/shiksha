"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import type { Word } from "@/content/topics";
import type { LanguageCode } from "@/lib/languages";
import type { TranslatedWord } from "@/types";
import { PracticeCard } from "./PracticeCard";

type WordDeckProps = {
  words: Word[];
  translated: TranslatedWord[];
  language: LanguageCode;
  accent: string;
  finishLabel: string;
  onFinish: () => void;
};

/** Steps through a set of words one practice card at a time. */
export function WordDeck({ words, translated, language, accent, finishLabel, onFinish }: WordDeckProps) {
  const [index, setIndex] = useState(0);
  const word = words[index];
  const isLast = index === words.length - 1;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <div className="h-3 flex-1 overflow-hidden rounded-full bg-line" aria-hidden>
          <div
            className="h-full rounded-full transition-all"
            style={{ width: `${((index + 1) / words.length) * 100}%`, backgroundColor: accent }}
          />
        </div>
        <span className="font-display font-bold text-ink-soft">
          {index + 1}/{words.length}
        </span>
      </div>

      <PracticeCard
        key={word.id}
        wordKey={`${language}:${word.id}`}
        emoji={word.emoji}
        word={translated[index]}
        language={language}
        accent={accent}
        others={translated.filter((_, other) => other !== index).map((item) => item.native)}
      />

      <div className="flex justify-between gap-3">
        <Button variant="white" onClick={() => setIndex(index - 1)} disabled={index === 0}>
          ← Back
        </Button>
        {isLast ? (
          <Button variant="sun" onClick={onFinish}>
            {finishLabel}
          </Button>
        ) : (
          <Button onClick={() => setIndex(index + 1)}>Next →</Button>
        )}
      </div>
    </div>
  );
}
