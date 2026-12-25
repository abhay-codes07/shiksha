"use client";

import Link from "next/link";
import { useState } from "react";
import { WordDeck } from "@/components/practice/WordDeck";
import { ErrorNote } from "@/components/ui/ErrorNote";
import { LoadingMascot } from "@/components/ui/LoadingMascot";
import type { Topic } from "@/content/topics";
import { useProfile } from "@/hooks/useProfile";
import { useTranslatedWords } from "@/hooks/useTranslatedWords";
import { LessonQuiz } from "./LessonQuiz";

/** A lesson is two parts: flip through the word cards, then play the listening quiz. */
export function Lesson({ topic }: { topic: Topic }) {
  const { profile } = useProfile();
  const { translated, loading, error, retry } = useTranslatedWords(
    topic.id,
    topic.words.map((word) => word.text),
    profile.learnLanguage,
    profile.homeLanguage,
  );
  const [quizzing, setQuizzing] = useState(false);

  if (error) return <ErrorNote message={error} onRetry={retry} />;
  if (loading || !translated) return <LoadingMascot label="Mitthu is fetching your words…" />;

  if (quizzing) {
    return (
      <LessonQuiz
        topic={topic}
        translated={translated}
        language={profile.learnLanguage}
        onBack={() => setQuizzing(false)}
      />
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <Link href="/learn" className="font-display font-bold text-ink-soft">
          ← Topics
        </Link>
        <h1 className="text-2xl font-extrabold">
          {topic.emoji} {topic.title}
        </h1>
      </div>

      <WordDeck
        words={topic.words}
        translated={translated}
        language={profile.learnLanguage}
        accent={topic.color}
        finishLabel="Play the quiz 🎯"
        onFinish={() => setQuizzing(true)}
      />
    </div>
  );
}
