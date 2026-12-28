"use client";

import { ArrowLeft, ArrowRight, Camera, Image as ImageIcon, X } from "lucide-react";
import { useCallback, useRef, useState, type ChangeEvent, type ReactNode } from "react";
import { BOOK_COLOR } from "@/components/BookLink";
import { LoadingMascot } from "@/components/motion";
import { NOT_STARTED, ReadAlong, type Reading } from "@/components/ReadAlong";
import { Art, Button, Card, Page } from "@/components/ui";
import { WordDeck } from "@/components/WordDeck";
import { useProfile, useSaved } from "@/hooks/useStore";
import { errorText, fetchBookPage } from "@/lib/api";
import { MAX_PAGES, moveItem, wordsFromPages } from "@/lib/bookPages";
import { getLanguage } from "@/lib/languages";
import { findLessonWord } from "@/lib/lessons";
import { shrinkPhoto } from "@/lib/shrinkPhoto";
import type { BookPage as BookText } from "@/types";

type Photo = { id: string; image: Blob };

type Status = { step: "photos"; problem?: string } | { step: "reading"; index: number };

/** Pages Mitthu has read, and where the child is: a page, or a word card after the last page. */
type OpenBook = { texts: BookText[]; index: number; reading: Reading; card: number | null } | null;

/** Photograph school book pages, read along with them in order, then practise a few of their words. */
function BookReader() {
  const { profile } = useProfile();
  const language = profile.learnLanguage;
  const home = profile.homeLanguage;
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [status, setStatus] = useState<Status>({ step: "photos" });
  // Only the words of the pages are saved, so a refresh does not lose them. The photos never are.
  const [open, setOpen] = useSaved<OpenBook>(`book.${language}.${home}`, null);
  /** Pages already read, so that trying again after a bad photo does not pay for the good ones twice. */
  const readRef = useRef(new Map<string, BookText>());

  function startAgain() {
    readRef.current.clear();
    setOpen(null);
    setPhotos([]);
    setStatus({ step: "photos" });
  }

  async function add(files: File[]) {
    const room = MAX_PAGES - photos.length;
    let problem = files.length > room ? `You can read up to ${MAX_PAGES} pages at a time.` : undefined;
    const added: Photo[] = [];
    for (const file of files.slice(0, room)) {
      try {
        added.push({ id: crypto.randomUUID(), image: await shrinkPhoto(file) });
      } catch {
        problem = "A photo could not be opened. Please try another one.";
      }
    }
    setPhotos((current) => [...current, ...added].slice(0, MAX_PAGES));
    setStatus({ step: "photos", problem });
  }

  /** One page at a time, so Sarvam is not flooded and the child can see how far Mitthu has got. */
  async function read() {
    const texts: BookText[] = [];
    for (const [index, { id, image }] of photos.entries()) {
      setStatus({ step: "reading", index });
      const key = `${id} ${language} ${home}`;
      try {
        const text = readRef.current.get(key) ?? await fetchBookPage(image, language, home);
        readRef.current.set(key, text);
        texts.push(text);
      } catch (cause) {
        const where = photos.length > 1 ? `Page ${index + 1}: ` : "";
        return setStatus({ step: "photos", problem: where + errorText(cause) });
      }
    }
    setStatus({ step: "photos" });
    setOpen({ texts, index: 0, reading: NOT_STARTED, card: null });
  }

  if (status.step === "reading") {
    return (
      <LoadingMascot
        label={photos.length > 1 ? `Mitthu is reading page ${status.index + 1} of ${photos.length}…` : "Mitthu is reading your page…"}
      />
    );
  }
  if (!open) {
    return (
      <PhotoPicker
        languageName={getLanguage(language).name}
        photos={photos}
        problem={status.problem}
        onAdd={add}
        onChange={(next) => { setPhotos(next); setStatus({ step: "photos" }); }}
        onRead={read}
      />
    );
  }

  const { texts, index, reading, card } = open;
  const words = wordsFromPages(texts);
  if (card !== null) {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="text-2xl font-extrabold sm:text-3xl">Words from your book</h1>
        <WordDeck
          words={words.map(({ native }) =>
            findLessonWord(native, language, home)?.word ?? { id: `book-${native}`, text: native, emoji: "📖" })}
          translated={words}
          language={language}
          accent={BOOK_COLOR}
          index={card}
          onTurn={(next) => setOpen({ ...open, card: next })}
          finishLabel="More pages"
          onFinish={startAgain}
        />
      </div>
    );
  }

  const isLast = index === texts.length - 1;
  function next() {
    if (!isLast) setOpen({ texts, index: index + 1, reading: NOT_STARTED, card: null });
    else if (words.length > 0) setOpen({ texts, index, reading, card: 0 });
    else startAgain();
  }
  return (
    <ReadAlong
      key={index}
      title={texts.length > 1 ? `Page ${index + 1} of ${texts.length}` : "Your book page"}
      titleIsNative={false}
      lines={texts[index].lines}
      language={language}
      emoji="📖"
      color={BOOK_COLOR}
      reading={reading}
      onReading={(next) => setOpen({ ...open, reading: next })}
      finishLabel="I finished the page"
      finishedTitle="Well read!"
      nextLabel={!isLast ? "Next page" : words.length > 0 ? "Practise the words" : "More pages"}
      onNext={next}
    />
  );
}

type PhotoPickerProps = {
  languageName: string;
  photos: Photo[];
  problem?: string;
  onAdd: (files: File[]) => Promise<void>;
  onChange: (photos: Photo[]) => void;
  onRead: () => void;
};

/** Collects photos of pages, from the camera or the device, and lets the child put them in order. */
function PhotoPicker({ languageName, photos, problem, onAdd, onChange, onRead }: PhotoPickerProps) {
  const cameraRef = useRef<HTMLInputElement>(null);
  const galleryRef = useRef<HTMLInputElement>(null);
  const [opening, setOpening] = useState(false);
  const started = photos.length > 0;
  const busy = opening || photos.length >= MAX_PAGES;

  async function handleChange({ target }: ChangeEvent<HTMLInputElement>) {
    const files = [...(target.files ?? [])];
    // Cleared so that picking the same photo again still counts as a change.
    target.value = "";
    if (files.length === 0) return;
    setOpening(true);
    await onAdd(files);
    setOpening(false);
  }
  const input = { type: "file", accept: "image/*", className: "hidden", onChange: handleChange };

  return (
    <Card centered className="max-w-2xl gap-4">
      {!started && <Art emoji="📷" size={150} className="h-28 w-28 animate-pop sm:h-38 sm:w-38" />}
      <h1 className="text-3xl font-extrabold sm:text-4xl">{started ? "Are the pages in order?" : "Snap your textbook"}</h1>
      <p className="max-w-md text-lg text-ink-soft">
        {started
          ? "Check that you can see the words clearly. Use the arrows to move a page."
          : `Add up to ${MAX_PAGES} pages in ${languageName}, in order. Mitthu will read them with you.`}
      </p>

      {started && (
        <ol className="grid w-full grid-cols-2 gap-3 sm:grid-cols-3">
          {photos.map((photo, index) => (
            <li key={photo.id} className="flex flex-col gap-2 rounded-2xl bg-canvas p-2 ring-1 ring-line">
              <PhotoPreview image={photo.image} page={index + 1} />
              <span className="font-bold">Page {index + 1}</span>
              <span className="flex justify-between">
                <PhotoButton label={`Move page ${index + 1} earlier`} disabled={opening || index === 0} onClick={() => onChange(moveItem(photos, index, -1))}>
                  <ArrowLeft size={20} aria-hidden />
                </PhotoButton>
                <PhotoButton label={`Remove page ${index + 1}`} disabled={opening} onClick={() => onChange(photos.filter(({ id }) => id !== photo.id))}>
                  <X size={20} aria-hidden />
                </PhotoButton>
                <PhotoButton label={`Move page ${index + 1} later`} disabled={opening || index === photos.length - 1} onClick={() => onChange(moveItem(photos, index, 1))}>
                  <ArrowRight size={20} aria-hidden />
                </PhotoButton>
              </span>
            </li>
          ))}
        </ol>
      )}
      {problem && <p className="font-semibold text-rose" role="alert">{problem}</p>}

      <input ref={cameraRef} {...input} capture="environment" aria-label="Take a photo of a page" />
      <input ref={galleryRef} {...input} multiple aria-label="Choose photos of pages" />
      <div className="mt-1 flex flex-wrap justify-center gap-3">
        <Button size={started ? "md" : "lg"} variant={started ? "outline" : "primary"} disabled={busy} onClick={() => cameraRef.current?.click()}>
          <Camera aria-hidden /> Take a photo
        </Button>
        <Button size={started ? "md" : "lg"} variant="outline" disabled={busy} onClick={() => galleryRef.current?.click()}>
          <ImageIcon aria-hidden /> Choose photos
        </Button>
      </div>
      {started && (
        <Button size="lg" disabled={opening} onClick={onRead}>
          {photos.length > 1 ? `Read ${photos.length} pages` : "Read this page"} <ArrowRight aria-hidden />
        </Button>
      )}
      <p className="max-w-md text-ink-soft">
        Only the pages, please: no people, and no names. Sarvam AI reads the photos and may keep them for
        up to 45 days. Shiksha does not keep them.
      </p>
    </Card>
  );
}

type PhotoButtonProps = { label: string; disabled: boolean; onClick: () => void; children: ReactNode };

function PhotoButton({ label, children, ...props }: PhotoButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      className="flex h-11 w-10 items-center justify-center rounded-xl bg-white ring-1 ring-line transition active:scale-95 disabled:opacity-30"
      {...props}
    >
      {children}
    </button>
  );
}

/** A photo in memory. Its address is made when the picture appears and let go when it leaves the screen. */
function PhotoPreview({ image, page }: { image: Blob; page: number }) {
  const show = useCallback((element: HTMLImageElement) => {
    const address = URL.createObjectURL(image);
    element.src = address;
    return () => URL.revokeObjectURL(address);
  }, [image]);
  // eslint-disable-next-line @next/next/no-img-element -- a photo in memory, not a file to optimise
  return <img ref={show} alt={`Your photo of page ${page}`} className="h-44 w-full rounded-xl bg-white object-contain sm:h-56" />;
}

export default function BookPage() {
  return <Page><BookReader /></Page>;
}
