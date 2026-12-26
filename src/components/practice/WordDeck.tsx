"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { useState, type CSSProperties } from "react";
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
  const [direction, setDirection] = useState(1);
  const word = words[index];
  const isLast = index === words.length - 1;

  function turn(step: 1 | -1) {
    setDirection(step);
    setIndex(index + step);
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <div className="flex flex-1 gap-1.5" aria-hidden>
          {words.map(({ id }, position) => (
            <span key={id} className="h-1.5 flex-1 overflow-hidden rounded-full bg-line">
              <span
                className="block h-full origin-left rounded-full transition-transform duration-500 ease-glide"
                style={{ backgroundColor: accent, transform: `scaleX(${position <= index ? 1 : 0})` }}
              />
            </span>
          ))}
        </div>
        <span className="font-bold text-ink-soft tabular-nums">
          {index + 1}/{words.length}
        </span>
      </div>

      <div
        key={word.id}
        className="animate-next"
        style={{ "--from": `${direction * 56}px` } as CSSProperties}
      >
        <PracticeCard
          wordKey={`${language}:${word.id}`}
          emoji={word.emoji}
          word={translated[index]}
          language={language}
          accent={accent}
          others={translated.filter((_, other) => other !== index).map((item) => item.native)}
        />
      </div>

      <div className="flex justify-between gap-3">
        <Button variant="outline" onClick={() => turn(-1)} disabled={index === 0}>
          <ArrowLeft size={20} aria-hidden /> Back
        </Button>
        {isLast ? (
          <Button onClick={onFinish}>
            {finishLabel} <ArrowRight size={20} aria-hidden />
          </Button>
        ) : (
          <Button variant="ink" onClick={() => turn(1)}>
            Next <ArrowRight size={20} aria-hidden />
          </Button>
        )}
      </div>
    </div>
  );
}
