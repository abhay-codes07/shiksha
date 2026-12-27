"use client";

import { ArrowRight, Camera, Image as ImageIcon, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { LoadingMascot } from "@/components/motion";
import { ReadAlong } from "@/components/ReadAlong";
import { Art, Button, Card, ErrorNote, Page } from "@/components/ui";
import { WordDeck } from "@/components/WordDeck";
import { useProfile } from "@/hooks/useStore";
import { errorText, fetchBookPage } from "@/lib/api";
import { getLanguage } from "@/lib/languages";
import { findLessonWord } from "@/lib/lessons";
import { shrinkPhoto } from "@/lib/shrinkPhoto";
import type { BookPage as BookText } from "@/types";

const COLOR = "#1E62C4";

type Status =
  | { step: "pick" | "reading" }
  | { step: "confirm"; photo: Blob; preview: string }
  | { step: "page" | "words"; page: BookText }
  | { step: "error"; message: string };

/** Photograph a school book page, read along with it, then practise a few of its words. */
function BookReader() {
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
      setStatus({ step: "page", page: await fetchBookPage(photo, language, profile.homeLanguage) });
    } catch (cause) {
      setStatus({ step: "error", message: errorText(cause) });
    }
  }

  switch (status.step) {
    case "pick":
      return <PhotoPicker languageName={getLanguage(language).name} onPick={choose} />;
    case "confirm":
      return (
        <Card centered className="max-w-2xl gap-4">
          <h1 className="text-2xl font-extrabold sm:text-3xl">Can you see the words clearly?</h1>
          {/* eslint-disable-next-line @next/next/no-img-element -- a photo in memory, not a file to optimise */}
          <img src={status.preview} alt="The page you photographed" className="max-h-[48dvh] rounded-2xl ring-1 ring-line" />
          <div className="flex flex-wrap justify-center gap-3">
            <Button variant="outline" onClick={startAgain}><RotateCcw size={20} aria-hidden /> Another photo</Button>
            <Button onClick={() => read(status.photo)}>Read this page <ArrowRight size={20} aria-hidden /></Button>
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
      return (
        <div className="flex flex-col gap-4">
          <h1 className="text-2xl font-extrabold sm:text-3xl">Words from your page</h1>
          <WordDeck
            words={words.map(({ native }) =>
              findLessonWord(native, language, profile.homeLanguage)?.word ?? { id: `book-${native}`, text: native, emoji: "📖" })}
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

/** Asks for a photo of a page, from the camera or from the device. */
function PhotoPicker({ languageName, onPick }: { languageName: string; onPick: (photo: File) => void }) {
  const cameraRef = useRef<HTMLInputElement>(null);
  const galleryRef = useRef<HTMLInputElement>(null);

  function handleChange({ target }: ChangeEvent<HTMLInputElement>) {
    const photo = target.files?.[0];
    // Cleared so that picking the same photo again still counts as a change.
    target.value = "";
    if (photo) onPick(photo);
  }
  const input = { type: "file", accept: "image/*", className: "hidden", onChange: handleChange };

  return (
    <Card centered className="max-w-2xl gap-4">
      <Art emoji="📷" size={150} className="h-28 w-28 animate-pop sm:h-38 sm:w-38" />
      <h1 className="text-3xl font-extrabold sm:text-4xl">Snap your textbook</h1>
      <p className="max-w-md text-lg text-ink-soft">Take a photo of a page in {languageName}. Mitthu will read it with you.</p>
      <input ref={cameraRef} {...input} capture="environment" aria-label="Take a photo of a page" />
      <input ref={galleryRef} {...input} aria-label="Choose a photo of a page" />
      <div className="mt-1 flex flex-wrap justify-center gap-3">
        <Button size="lg" onClick={() => cameraRef.current?.click()}><Camera aria-hidden /> Take a photo</Button>
        <Button size="lg" variant="outline" onClick={() => galleryRef.current?.click()}><ImageIcon aria-hidden /> Choose one</Button>
      </div>
      <p className="max-w-md text-ink-soft">
        Only the page, please: no people, and no names. Sarvam AI reads the photo and may keep it for
        up to 45 days. Shiksha does not keep it.
      </p>
    </Card>
  );
}

export default function BookPage() {
  return <Page><BookReader /></Page>;
}
