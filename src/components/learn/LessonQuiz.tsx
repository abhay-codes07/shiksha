"use client";

import Link from "next/link";
import { useState } from "react";
import { ListenButton } from "@/components/practice/ListenButton";
import { Button, buttonStyles } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Confetti } from "@/components/ui/Confetti";
import { Mascot } from "@/components/ui/Mascot";
import { Stars } from "@/components/ui/Stars";
import type { Topic } from "@/content/topics";
import { useProgress } from "@/hooks/useProgress";
import { useSpeaker } from "@/hooks/useSpeaker";
import type { LanguageCode } from "@/lib/languages";
import { buildQuizRounds } from "@/lib/quiz";
import type { TranslatedWord } from "@/types";

type LessonQuizProps = {
  topic: Topic;
  translated: TranslatedWord[];
  language: LanguageCode;
  onBack: () => void;
};

/** Hear a word, tap its picture. Each first-try right answer earns a star. */
export function LessonQuiz({ topic, translated, language, onBack }: LessonQuizProps) {
  const rounds = buildQuizRounds(topic.words.length);
  const speaker = useSpeaker();
  const { addStars } = useProgress();
  const [roundIndex, setRoundIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [correctCount, setCorrectCount] = useState(0);

  if (roundIndex >= rounds.length) {
    const earned = Math.round((correctCount / rounds.length) * 3);
    return (
      <Card className="flex flex-col items-center gap-4 text-center">
        <Confetti />
        <Mascot mood="cheer" className="animate-float" />
        <h1 className="text-3xl font-extrabold">Lesson complete!</h1>
        <Stars earned={earned} size="text-5xl" />
        <p className="text-lg">
          You got {correctCount} of {rounds.length} right.
        </p>
        <div className="flex gap-3">
          <Button variant="white" onClick={onBack}>
            See words again
          </Button>
          <Link href="/learn" className={buttonStyles()}>
            More topics →
          </Link>
        </div>
      </Card>
    );
  }

  const round = rounds[roundIndex];
  const answerWord = translated[round.answer];
  const answered = picked !== null;

  function pick(option: number) {
    if (answered) return;
    setPicked(option);
    if (option === round.answer) {
      setCorrectCount(correctCount + 1);
      addStars(1);
    }
  }

  function nextRound() {
    setPicked(null);
    setRoundIndex(roundIndex + 1);
  }

  return (
    <Card className="flex flex-col items-center gap-5 text-center">
      <p className="font-display font-bold text-ink-soft">
        Question {roundIndex + 1} of {rounds.length}
      </p>
      <h1 className="text-3xl font-extrabold">Listen! Which one is it?</h1>

      <ListenButton
        playing={speaker.speaking === answerWord.native}
        onClick={() => speaker.speak(answerWord.native, language)}
        label="Play the word"
      />
      {speaker.error && <p className="font-semibold text-rose-dark">{speaker.error}</p>}

      <div className="grid w-full grid-cols-2 gap-3">
        {round.options.map((option) => {
          const isAnswer = option === round.answer;
          const state = !answered
            ? "border-line hover:-translate-y-1"
            : isAnswer
              ? "border-leaf bg-leaf/10"
              : option === picked
                ? "border-rose bg-rose/10 animate-wiggle"
                : "border-line opacity-50";
          return (
            <button
              key={option}
              type="button"
              onClick={() => pick(option)}
              disabled={answered}
              aria-label={topic.words[option].text}
              className={`rounded-3xl border-4 bg-white p-4 text-7xl transition-transform ${state}`}
            >
              {topic.words[option].emoji}
            </button>
          );
        })}
      </div>

      <div className="min-h-20" aria-live="polite">
        {answered && (
          <div className="flex flex-col items-center gap-2 animate-pop">
            <p className="font-display text-xl font-bold">
              {picked === round.answer ? "Yes! 🎉" : "Not quite."}{" "}
              <span lang={language}>{answerWord.native}</span> = {answerWord.meaning}
            </p>
            <Button onClick={nextRound}>Next →</Button>
          </div>
        )}
      </div>
    </Card>
  );
}
