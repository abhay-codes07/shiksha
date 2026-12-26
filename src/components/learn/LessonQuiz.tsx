"use client";

import { ArrowRight, Check, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { ListenButton } from "@/components/practice/ListenButton";
import { Art } from "@/components/ui/Art";
import { Button, buttonStyles } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Confetti } from "@/components/ui/Confetti";
import { Mascot } from "@/components/ui/Mascot";
import { Stars } from "@/components/ui/Stars";
import type { Topic } from "@/content/topics";
import { useProgress } from "@/hooks/useProgress";
import { useSpeaker } from "@/hooks/useSpeaker";
import { htmlLang, type LanguageCode } from "@/lib/languages";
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
      <Card className="mx-auto flex w-full max-w-2xl flex-col items-center gap-4 py-10! text-center animate-rise">
        <Confetti />
        <Mascot mood="cheer" size={170} />
        <h1 className="text-4xl font-extrabold">Lesson complete!</h1>
        <Stars earned={earned} size={72} />
        <p className="text-lg text-ink-soft">
          You got {correctCount} of {rounds.length} right.
        </p>
        <div className="mt-2 flex flex-wrap justify-center gap-3">
          <Button variant="outline" onClick={onBack}>
            See words again
          </Button>
          <Link href="/learn" className={buttonStyles()}>
            More topics <ArrowRight size={20} aria-hidden />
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

  const playing = speaker.speaking === answerWord.native;

  return (
    <Card className="mx-auto flex w-full max-w-4xl flex-col items-center gap-5 text-center">
      <p className="font-semibold text-ink-soft">
        Question {roundIndex + 1} of {rounds.length}
      </p>
      <h2 className="text-3xl font-extrabold">Listen! Which one is it?</h2>

      <ListenButton
        active={playing}
        sounding={playing && speaker.spokenWord >= 0}
        onClick={() => speaker.speak(answerWord.native, language)}
        label="Play the word"
      />
      {speaker.error && <p className="font-semibold text-rose">{speaker.error}</p>}

      <div key={roundIndex} className="grid w-full grid-cols-2 gap-3 animate-next sm:gap-4 md:grid-cols-4">
        {round.options.map((option) => {
          const isAnswer = option === round.answer;
          const state = !answered
            ? "ring-1 ring-line hover:-translate-y-1 hover:shadow-lift active:scale-95"
            : isAnswer
              ? "bg-leaf/10 ring-4 ring-leaf"
              : option === picked
                ? "bg-rose/10 ring-4 ring-rose animate-shake"
                : "opacity-35 ring-1 ring-line";
          return (
            <button
              key={option}
              type="button"
              onClick={() => pick(option)}
              disabled={answered}
              aria-label={topic.words[option].text}
              className={`relative flex items-center justify-center rounded-3xl bg-white p-4 transition duration-300 ease-glide sm:p-6 ${state}`}
            >
              <Art emoji={topic.words[option].emoji} size={120} className="h-24 w-24 sm:h-30 sm:w-30" />
              {answered && (isAnswer || option === picked) && (
                <span
                  className={`absolute top-3 right-3 rounded-full p-1.5 text-white animate-pop ${isAnswer ? "bg-leaf" : "bg-rose"}`}
                >
                  {isAnswer ? <Check size={20} strokeWidth={3} aria-hidden /> : <X size={20} strokeWidth={3} aria-hidden />}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="min-h-24" aria-live="polite">
        {answered && (
          <div className="flex flex-col items-center gap-3 animate-rise">
            <p className="text-xl font-bold">
              {picked === round.answer ? "Yes!" : "Not quite."}{" "}
              <span lang={htmlLang(language)}>{answerWord.native}</span> = {answerWord.meaning}
            </p>
            <Button variant="ink" onClick={nextRound}>
              Next <ArrowRight size={20} aria-hidden />
            </Button>
          </div>
        )}
      </div>
    </Card>
  );
}
