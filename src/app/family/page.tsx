"use client";

import { ArrowRight, Download, Send } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { HomeText, useHomeText } from "@/components/HomeText";
import { Mascot } from "@/components/motion";
import { Art, Button, buttonStyles, Card, Page } from "@/components/ui";
import type { Word } from "@/content/topics";
import { useProfile, useProgress } from "@/hooks/useStore";
import { drawCard } from "@/lib/drawCard";
import { inHomeScript } from "@/lib/homeScript";
import { knownWords } from "@/lib/knownWords";
import { getLanguage, htmlLang } from "@/lib/languages";
import { teachWord } from "@/lib/lessons";

type Picture = { file: File; address: string };

/** Turns a word the child has learnt into a picture their family can send on. */
function FamilyCards() {
  const { profile } = useProfile();
  const { progress } = useProgress();
  const language = getLanguage(profile.learnLanguage);
  const known = knownWords(progress.learnedWords, language.code);
  // Greetings first, because "I love you" is the message a grandparent would most like to get.
  const isGreeting = (word: Word) => word.id.startsWith("greetings-");
  const words = [...known.filter(isGreeting), ...known.filter((word) => !isGreeting(word)).reverse()];
  const [chosenId, setChosenId] = useState<string | null>(null);
  const chosen = words.find((word) => word.id === chosenId) ?? words[0];

  if (!chosen) {
    return (
      <Card centered className="max-w-lg gap-4">
        <Mascot size={150} />
        <h1 className="text-3xl font-extrabold">Your cards will be here!</h1>
        <p className="text-lg text-ink-soft">Say a word well, and you can send it to your family.</p>
        <Link href="/learn/greetings" className={buttonStyles({ size: "lg" })}>Learn to say hello <ArrowRight aria-hidden /></Link>
      </Card>
    );
  }
  return (
    <div className="flex flex-col gap-5">
      <h1 className="text-3xl font-extrabold sm:text-4xl">Send a card to your family</h1>
      <div className="grid gap-5 md:grid-cols-2">
        <CardPreview key={chosen.id} word={chosen} />
        <div className="grid grid-cols-3 content-start gap-2.5" role="radiogroup" aria-label="Pick a word">
          {words.map((word) => (
            <button
              key={word.id}
              type="button"
              role="radio"
              aria-checked={word === chosen}
              onClick={() => setChosenId(word.id)}
              className={`flex min-w-0 flex-col items-center gap-1 rounded-2xl bg-white p-2.5 transition duration-200 active:scale-95 ${
                word === chosen ? "ring-3 ring-accent" : "ring-1 ring-line"
              }`}
            >
              <Art emoji={word.emoji} size={56} />
              <span className="w-full text-center leading-tight font-bold wrap-anywhere" lang={htmlLang(language.code)}>
                {teachWord(word.text, language.code, profile.homeLanguage).native}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function CardPreview({ word }: { word: Word }) {
  const { name, learnLanguage, homeLanguage } = useProfile().profile;
  const homeText = useHomeText();
  const [picture, setPicture] = useState<Picture | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const language = getLanguage(learnLanguage);
  const { native, roman, meaning } = teachWord(word.text, learnLanguage, homeLanguage);
  const reading = inHomeScript(native, learnLanguage, homeLanguage) || roman;
  const caption = `${name}: “${homeText("I know this word!")}”`;

  // Drawn before the button is tapped, because phones only open the share sheet straight after a tap.
  useEffect(() => {
    let address: string | undefined;
    let left = false;
    drawCard({ emoji: word.emoji, native, reading, meaning, caption, color: language.color })
      .then((blob) => {
        if (left) return;
        address = URL.createObjectURL(blob);
        setPicture({ file: new File([blob], "shiksha.png", { type: blob.type }), address });
      })
      .catch(() => { if (!left) setProblem("The card could not be made. Please try again."); });
    return () => {
      left = true;
      if (address) URL.revokeObjectURL(address);
    };
  }, [word.emoji, native, reading, meaning, caption, language.color]);

  const canShare = picture !== null && typeof navigator.canShare === "function" && navigator.canShare({ files: [picture.file] });

  async function send() {
    setProblem(null);
    try {
      await navigator.share({ files: [picture!.file], text: `${native} = ${meaning}` });
    } catch (cause) {
      // Closing the share sheet without choosing anyone is not a problem.
      if (!(cause instanceof DOMException && cause.name === "AbortError")) setProblem("The card could not be sent. Save it instead.");
    }
  }

  return (
    <Card className="flex flex-col items-center gap-4">
      {picture
        // eslint-disable-next-line @next/next/no-img-element -- a picture in memory, not a file to optimise
        ? <img src={picture.address} alt={`${native}, ${meaning}. ${caption}`} className="w-full max-w-80 rounded-2xl animate-pop" />
        : <div className="skeleton aspect-4/5 w-full max-w-80 rounded-2xl" />}
      {problem && <p className="font-semibold text-rose" role="alert">{problem}</p>}
      <div className="flex flex-wrap justify-center gap-3">
        {canShare && <Button size="lg" onClick={send}><Send aria-hidden /> <HomeText>Send</HomeText></Button>}
        {picture && (
          <a href={picture.address} download="shiksha.png" className={buttonStyles({ variant: canShare ? "outline" : "primary", size: "lg" })}>
            <Download aria-hidden /> <HomeText>Save</HomeText>
          </a>
        )}
      </div>
      <p className="text-center text-sm text-ink-soft">The card shows your first name. Ask a grown-up before you send it.</p>
    </Card>
  );
}

export default function FamilyPage() {
  return <Page><FamilyCards /></Page>;
}
