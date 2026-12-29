"use client";

import { RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { HomeText, useHomeText } from "@/components/HomeText";
import { MicButton } from "@/components/MicButton";
import { LetterField, Mascot } from "@/components/motion";
import { SoundIcon, SpokenText, TypingDots } from "@/components/Sound";
import { Art, Button, Page } from "@/components/ui";
import { useRecorder } from "@/hooks/useRecorder";
import { useSpeaker, type Speaker } from "@/hooks/useSpeaker";
import { useProfile, useProgress, useSaved } from "@/hooks/useStore";
import { errorText, fetchBuddyReply, transcribe } from "@/lib/api";
import { chatHistory, type ChatLine } from "@/lib/chat";
import { getLanguage, type LanguageCode } from "@/lib/languages";


const NO_LINES: ChatLine[] = [];
/** Older lines are let go, so a long friendship does not fill up the browser's storage. */
const MAX_SAVED_LINES = 60;

const STARTERS = ["Hello Mitthu!", "Tell me a joke", "What is your favourite fruit?", "Ask me a question"];

/** A spoken conversation with Mitthu, who always answers in the language being learnt. */
export default function BuddyPage() {
  const { learnLanguage, homeLanguage } = useProfile().profile;
  const { addStars } = useProgress();
  const homeText = useHomeText();
  const recorder = useRecorder();
  const speaker = useSpeaker();
  const [lines, setLines] = useSaved(`chat.${learnLanguage}.${homeLanguage}`, NO_LINES);
  const [thinking, setThinking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [praise, setPraise] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const language = getLanguage(learnLanguage);

  // Keep the newest message in view as the conversation grows.
  useEffect(() => {
    if (lines.length > 0) endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [lines.length, thinking]);

  async function whileThinking(work: () => Promise<void>) {
    setThinking(true);
    try {
      await work();
    } catch (cause) {
      setError(errorText(cause));
    } finally {
      setThinking(false);
    }
  }

  /** `written` is what the model gets if not the words on screen: it answers a ready-made question best in English. */
  function send(content: string, stars: number, written?: string) {
    const history: ChatLine[] = [...lines, { role: "user" as const, content, written }].slice(-MAX_SAVED_LINES);
    setLines(history);
    return answer(history, stars);
  }

  /** Mitthu's reply to the last line. Two stars when the child answered in the language they are learning. */
  async function answer(history: ChatLine[], stars: number) {
    setError(null);
    const { reply, meaning, written } = await fetchBuddyReply(chatHistory(history), learnLanguage, homeLanguage);
    setLines([...history, { role: "assistant", content: reply, meaning, written }]);
    addStars(stars);
    speaker.speak(reply, learnLanguage);
  }

  function startAgain() {
    speaker.stop();
    setLines(NO_LINES);
    setPraise(false);
    setError(null);
  }

  function listen() {
    speaker.stop();
    recorder.start((clip) => whileThinking(async () => {
      // No language is given, so Sarvam detects what the child actually spoke.
      const { transcript, languageCode } = await transcribe(clip);
      const inLanguage = languageCode === learnLanguage;
      setPraise(inLanguage);
      if (transcript.trim()) await send(transcript, inLanguage ? 2 : 1);
      else setError("I could not hear any words. Try once more!");
    }));
  }

  const problem = error ?? recorder.error ?? speaker.error;

  return (
    <Page>
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-5">
        <section className="stage relative flex items-end gap-3 overflow-hidden rounded-3xl px-5 pt-5 shadow-lift sm:gap-6 sm:px-8">
          <LetterField letters={language.letters} />
          <Mascot size={170} className="relative -mb-3 h-28 w-28 sm:h-42 sm:w-42" mood={thinking ? "think" : "happy"} talking={speaker.talking} />
          <div className="relative self-center pb-5">
            <h1 className="text-2xl font-extrabold sm:text-4xl"><HomeText>Chat with Mitthu</HomeText></h1>
            <p className="mt-1 leading-snug text-white/85 sm:text-lg">Mitthu talks in {language.name}. Speak in any way you can.</p>
          </div>
        </section>

        <div className="flex min-h-40 flex-col gap-3" aria-live="polite">
          {lines.length === 0 && (
            <div className="flex flex-wrap gap-2.5">
              {STARTERS.map((starter, index) => (
                <button
                  key={starter}
                  type="button"
                  onClick={() => whileThinking(() => send(homeText(starter), 1, starter))}
                  disabled={thinking}
                  style={{ animationDelay: `${index * 60}ms` }}
                  className="min-h-12 rounded-full bg-white px-5 font-semibold ring-1 ring-line transition duration-200 animate-rise hover:ring-ink-soft active:scale-95 disabled:opacity-40"
                >
                  <HomeText>{starter}</HomeText>
                </button>
              ))}
            </div>
          )}
          {lines.map((line, index) => <ChatBubble key={index} line={line} language={learnLanguage} speaker={speaker} />)}
          {lines.length > 0 && !thinking && !recorder.stream && (
            <Button variant="outline" className="self-center" onClick={startAgain}><RotateCcw size={20} aria-hidden /> <HomeText>New chat</HomeText></Button>
          )}
          {lines.at(-1)?.role === "user" && !thinking && !recorder.stream && (
            <Button className="self-center" onClick={() => whileThinking(() => answer(lines, praise ? 2 : 1))}><HomeText>Ask Mitthu again</HomeText></Button>
          )}
          {praise && !thinking && (
            <p className="flex items-center gap-2 self-end font-bold text-leaf animate-pop">
              <Art emoji="⭐" size={26} /> You spoke in {language.name}! Bonus star!
            </p>
          )}
          {thinking && <TypingDots />}
          {problem && <p className="font-semibold text-rose">{problem}</p>}
          <div ref={endRef} className="scroll-mb-72" />
        </div>

        <div className="pointer-events-none sticky bottom-28 z-10 flex justify-center">
          <div className="pointer-events-auto rounded-[2rem] bg-canvas/90 px-6 pt-4 pb-2 backdrop-blur">
            <MicButton stream={recorder.stream} busy={thinking} busyLabel="Mitthu is thinking…" onStart={listen} onStop={recorder.stop} />
          </div>
        </div>
      </div>
    </Page>
  );
}

function ChatBubble({ line, language, speaker }: { line: ChatLine; language: LanguageCode; speaker: Speaker }) {
  if (line.role === "user") {
    return (
      <p className="max-w-[85%] origin-bottom-right self-end rounded-3xl rounded-br-md bg-grape px-5 py-3 text-xl font-semibold text-white animate-pop">
        {line.content}
      </p>
    );
  }
  const word = speaker.wordIn(line.content);
  return (
    <div className="max-w-[88%] origin-bottom-left self-start rounded-3xl rounded-bl-md bg-white px-5 py-4 shadow-card ring-1 ring-line/70 animate-pop">
      <p className="text-2xl leading-snug font-bold"><SpokenText text={line.content} language={language} word={word} /></p>
      {line.meaning && <p className="mt-1.5 text-lg text-ink-soft">{line.meaning}</p>}
      <button
        type="button"
        onClick={() => speaker.speak(line.content, language)}
        className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-full bg-teal/10 px-4 font-bold text-teal transition duration-200 hover:bg-teal/20 active:scale-95"
      >
        <SoundIcon word={word} size={20} /> <HomeText>Hear again</HomeText>
      </button>
    </div>
  );
}
