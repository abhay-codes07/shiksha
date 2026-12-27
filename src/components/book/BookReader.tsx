"use client";

import { ArrowRight, RotateCcw } from "lucide-react";
import { useEffect, useState } from "react";
import { ReadAlong } from "@/components/practice/ReadAlong";
import { WordDeck } from "@/components/practice/WordDeck";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ErrorNote } from "@/components/ui/ErrorNote";
import { LoadingMascot } from "@/components/ui/LoadingMascot";
import type { Word } from "@/content/topics";
import { useProfile } from "@/hooks/useProfile";
import { fetchBookPage } from "@/lib/api";
import { getLanguage } from "@/lib/languages";
import { findLessonWord } from "@/lib/lessons";
import { shrinkPhoto } from "@/lib/shrinkPhoto";
import type { BookPage } from "@/types";
import { PhotoPicker } from "./PhotoPicker";

const COLOR = "#1E62C4";

type Status =
  | { step: "pick" }
  | { step: "confirm"; photo: Blob; preview: string }
  | { step: "reading" }
  | { step: "page"; page: BookPage }
  | { step: "words"; page: BookPage }
  | { step: "error"; message: string };

/** Photograph a school book page, read along with it, then practise a few of its words. */
export function BookReader() {
  const { profile } = useProfile();
  const [status, setStatus] = useState<Status>({ step: "pick" });
  const language = profile.learnLanguage;
  const startAgain = () => setStatus({ step: "pick" });

  // The preview lives in the browser's memory until it is let go.
  const preview = status.step === "confirm" ? status.preview : null;
  useEffect(() => {
    if (preview) return () => URL.revokeObjectURL(preview);
  }, [preview]);

  async function choose(picked: File) {
    try {
      const photo = await shrinkPhoto(picked);
      setStatus({ step: "confirm", photo, preview: URL.createObjectURL(photo) });
    } catch {
      setStatus({ step: "error", message: "That photo could not be opened. Please try another one." });
    }
  }

  async function read(photo: Blob) {
    setStatus({ step: "reading" });
    try {
      const page = await fetchBookPage(photo, language, profile.homeLanguage);
      setStatus({ step: "page", page });
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : "Something went wrong.";
      setStatus({ step: "error", message });
    }
  }

  switch (status.step) {
    case "pick":
      return <PhotoPicker languageName={getLanguage(language).name} onPick={choose} />;
    case "confirm":
      return (
        <Card className="mx-auto flex w-full max-w-2xl flex-col items-center gap-4 text-center animate-rise">
          <h1 className="text-2xl font-extrabold sm:text-3xl">Can you see the words clearly?</h1>
          {/* eslint-disable-next-line @next/next/no-img-element -- a photo in memory, not a file to optimise */}
          <img
            src={status.preview}
            alt="The page you photographed"
            className="max-h-[48dvh] rounded-2xl ring-1 ring-line"
          />
          <div className="flex flex-wrap justify-center gap-3">
            <Button variant="outline" onClick={startAgain}>
              <RotateCcw size={20} aria-hidden /> Another photo
            </Button>
            <Button onClick={() => read(status.photo)}>
              Read this page <ArrowRight size={20} aria-hidden />
            </Button>
          </div>
        </Card>
      );
    case "reading":
      return <LoadingMascot label="Mitthu is reading your page…" />;
    case "error":
      return <ErrorNote message={status.message} onRetry={startAgain} />;
    case "page": {
      const { page } = status;
      const hasWords = page.words.length > 0;
      return (
        <ReadAlong
          title="Your book page"
          titleIsNative={false}
          lines={page.lines}
          language={language}
          emoji="📖"
          color={COLOR}
          finishLabel="I finished the page"
          finishedTitle="Well read!"
          nextLabel={hasWords ? "Practise the words" : "Another page"}
          onNext={() => (hasWords ? setStatus({ step: "words", page }) : startAgain())}
        />
      );
    }
    case "words": {
      const { words } = status.page;
      const cards: Word[] = words.map(({ native }) => {
        const known = findLessonWord(native, language, profile.homeLanguage)?.word;
        return known ?? { id: `book-${native}`, text: native, emoji: "📖" };
      });
      return (
        <div className="flex flex-col gap-4">
          <h1 className="text-2xl font-extrabold sm:text-3xl">Words from your page</h1>
          <WordDeck
            words={cards}
            translated={words}
            language={language}
            accent={COLOR}
            finishLabel="Another page"
            onFinish={startAgain}
          />
        </div>
      );
    }
  }
}
