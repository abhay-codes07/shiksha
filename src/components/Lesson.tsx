"use client";

import { ArrowLeft, ArrowRight, Check, X } from "lucide-react";
import Link from "next/link";
import { useState, ViewTransition } from "react";
import type { Topic } from "@/content/topics";
import { useSpeaker } from "@/hooks/useSpeaker";
import { useProfile, useProgress, useSaved } from "@/hooks/useStore";
import { htmlLang, type LanguageCode } from "@/lib/languages";
import { teachWord } from "@/lib/lessons";
import { buildQuizRounds, type QuizRound } from "@/lib/quiz";
import type { TranslatedWord } from "@/types";
import { HomeText } from "./HomeText";
import { Celebration } from "./motion";
import { ListenButton } from "./Sound";
import { Art, Button, buttonStyles, Card, Stars } from "./ui";
import { WordDeck } from "./WordDeck";

/** Which card, and the quiz once it has started (one saved by an older version has no rounds). Saved, so a child carries on where they stopped. */
type Place = { card: number; quiz: Quiz | null };
type Quiz = { rounds: QuizRound[]; round: number; picked: number | null; correct: number };
const START: Place = { card: 0, quiz: null };

/** A lesson is two parts: flip through the word cards, then play the listening quiz. */
export function Lesson({ topic }: { topic: Topic }) {
  const { profile } = useProfile();
  const { markDone } = useProgress();
  const language = profile.learnLanguage;
  const [place, setPlace] = useSaved(`lesson.${language}.${topic.id}`, START);
  const [score, setScore] = useState<{ correct: number; total: number } | null>(null);
  const translated = topic.words.map((word) => teachWord(word.text, language, profile.homeLanguage));

  function finish(correct: number, total: number) {
    markDone(`lesson:${topic.id}`);
    setScore({ correct, total });
    setPlace(START);
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <Link href="/learn" aria-label="All topics" className={buttonStyles({ variant: "outline" })}>
          <ArrowLeft size={20} aria-hidden />
        </Link>
        <ViewTransition name={`topic-${topic.id}`} share="picture" default="none">
          <span><Art emoji={topic.emoji} size={48} /></span>
        </ViewTransition>
        <h1 className="text-2xl font-extrabold sm:text-3xl"><HomeText>{topic.title}</HomeText></h1>
      </div>
      {score !== null ? (
        <Celebration title="Lesson complete!">
          <Stars earned={Math.round((score.correct / score.total) * 3)} size={72} />
          <p className="text-lg text-ink-soft">You got {score.correct} of {score.total} right.</p>
          <div className="mt-2 flex flex-wrap justify-center gap-3">
            <Button variant="outline" onClick={() => setScore(null)}>See words again</Button>
            <Link href="/learn" className={buttonStyles()}>More topics <ArrowRight size={20} aria-hidden /></Link>
          </div>
        </Celebration>
      ) : place.quiz?.rounds ? (
        <LessonQuiz
          topic={topic}
          translated={translated}
          language={language}
          quiz={place.quiz}
          onQuiz={(quiz) => setPlace({ ...place, quiz })}
          onFinish={finish}
        />
      ) : (
        <WordDeck
          words={topic.words}
          translated={translated}
          language={language}
          accent={topic.color}
          index={place.card}
          onTurn={(card) => setPlace({ card, quiz: null })}
          finishLabel="Play the quiz"
          onFinish={() => setPlace({ card: 0, quiz: { rounds: buildQuizRounds(topic.words.length), round: 0, picked: null, correct: 0 } })}
        />
      )}
    </div>
  );
}

type LessonQuizProps = {
  topic: Topic;
  translated: TranslatedWord[];
  language: LanguageCode;
  quiz: Quiz;
  onQuiz: (quiz: Quiz) => void;
  onFinish: (correct: number, total: number) => void;
};

/** Hear a word, tap its picture. Each first-try right answer earns a star. */
function LessonQuiz({ topic, translated, language, quiz, onQuiz, onFinish }: LessonQuizProps) {
  const speaker = useSpeaker();
  const { addStars } = useProgress();
  const { rounds, round, picked, correct } = quiz;
  const { answer, options } = rounds[round];
  const { native, meaning } = translated[answer];
  const answered = picked !== null;

  function pick(option: number) {
    onQuiz({ rounds, round, picked: option, correct: option === answer ? correct + 1 : correct });
    if (option === answer) addStars(1);
  }

  function next() {
    if (round + 1 < rounds.length) onQuiz({ rounds, round: round + 1, picked: null, correct });
    else onFinish(correct, rounds.length);
  }

  function look(option: number): string {
    if (!answered) return "ring-1 ring-line hover:-translate-y-1 hover:shadow-lift active:scale-95";
    if (option === answer) return "bg-leaf/10 ring-4 ring-leaf";
    return option === picked ? "bg-rose/10 ring-4 ring-rose animate-shake" : "opacity-35 ring-1 ring-line";
  }

  return (
    <Card className="mx-auto flex w-full max-w-4xl flex-col items-center gap-5 text-center">
      <p className="font-semibold text-ink-soft">Question {round + 1} of {rounds.length}</p>
      <h2 className="text-3xl font-extrabold"><HomeText>Listen! Which one is it?</HomeText></h2>
      <ListenButton speaker={speaker} text={native} language={language} />
      {speaker.error && <p className="font-semibold text-rose">{speaker.error}</p>}

      <div key={round} className="grid w-full grid-cols-2 gap-3 animate-next sm:gap-4 md:grid-cols-4">
        {options.map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => pick(option)}
            disabled={answered}
            aria-label={topic.words[option].text}
            className={`relative flex items-center justify-center rounded-3xl bg-white p-4 transition duration-300 ease-glide sm:p-6 ${look(option)}`}
          >
            <Art emoji={topic.words[option].emoji} size={120} className="h-24 w-24 sm:h-30 sm:w-30" />
            {answered && (option === answer || option === picked) && (
              <span className={`absolute top-3 right-3 rounded-full p-1.5 text-white animate-pop ${option === answer ? "bg-leaf" : "bg-rose"}`}>
                {option === answer ? <Check size={20} strokeWidth={3} aria-hidden /> : <X size={20} strokeWidth={3} aria-hidden />}
              </span>
            )}
          </button>
        ))}
      </div>

      <div className="min-h-24" aria-live="polite">
        {answered && (
          <div className="flex flex-col items-center gap-3 animate-rise">
            <p className="text-xl font-bold">
              <HomeText>{picked === answer ? "Yes!" : "Not quite."}</HomeText> <span lang={htmlLang(language)}>{native}</span> = {meaning}
            </p>
            <Button variant="ink" onClick={next}>
              <HomeText>Next</HomeText> <ArrowRight size={20} aria-hidden />
            </Button>
          </div>
        )}
      </div>
    </Card>
  );
}
