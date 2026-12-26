"use client";

import { useEffect, useRef, useState } from "react";
import { MicButton } from "@/components/practice/MicButton";
import { Art } from "@/components/ui/Art";
import { LetterField } from "@/components/ui/LetterField";
import { Mascot } from "@/components/ui/Mascot";
import { useProfile } from "@/hooks/useProfile";
import { useProgress } from "@/hooks/useProgress";
import { useRecorder } from "@/hooks/useRecorder";
import { useSpeaker } from "@/hooks/useSpeaker";
import { fetchBuddyReply, transcribe } from "@/lib/api";
import { getLanguage } from "@/lib/languages";
import type { BuddyMessage } from "@/types";
import { ChatBubble, type ChatLine } from "./ChatBubble";

/** Only recent turns are sent, which keeps replies fast and the request small. */
const MAX_TURNS_SENT = 8;

const STARTERS = ["Hello Mitthu!", "Tell me a joke", "What is your favourite fruit?", "Ask me a question"];

/** A spoken conversation with Mitthu, who always answers in the language being learnt. */
export function BuddyChat() {
  const { profile } = useProfile();
  const { addStars } = useProgress();
  const recorder = useRecorder();
  const speaker = useSpeaker();
  const [lines, setLines] = useState<ChatLine[]>([]);
  const [thinking, setThinking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [praise, setPraise] = useState(false);

  const endRef = useRef<HTMLDivElement>(null);

  const language = getLanguage(profile.learnLanguage);

  // Keep the newest message in view as the conversation grows.
  useEffect(() => {
    if (lines.length > 0) endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [lines.length, thinking]);

  /** `bonus` is true when the child answered in the language they are learning. */
  async function send(text: string, bonus = false) {
    const history = [...lines, { role: "user" as const, content: text }];
    setLines(history);
    setThinking(true);
    setError(null);
    try {
      const messages: BuddyMessage[] = history
        .slice(-MAX_TURNS_SENT)
        .map(({ role, content }) => ({ role, content }));
      const { reply, meaning } = await fetchBuddyReply(
        messages,
        profile.learnLanguage,
        profile.homeLanguage,
      );
      setLines([...history, { role: "assistant", content: reply, meaning }]);
      addStars(bonus ? 2 : 1);
      speaker.speak(reply, profile.learnLanguage);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Something went wrong.");
    } finally {
      setThinking(false);
    }
  }

  function startListening() {
    speaker.stop();
    recorder.start(async (clip) => {
      if (!clip) return;
      setThinking(true);
      try {
        // No language is given, so Sarvam detects what the child actually spoke.
        const heard = await transcribe(clip);
        const spokeLearnLanguage = heard.languageCode === profile.learnLanguage;
        setPraise(spokeLearnLanguage);
        if (heard.transcript.trim()) await send(heard.transcript, spokeLearnLanguage);
        else setError("I could not hear any words. Try once more!");
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : "Something went wrong.");
      } finally {
        setThinking(false);
      }
    });
  }

  const problem = error ?? recorder.error ?? speaker.error;

  const talking = speaker.spokenWord >= 0;

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-5">
      <section className="stage relative flex items-end gap-3 overflow-hidden rounded-3xl px-5 pt-5 shadow-lift sm:gap-6 sm:px-8">
        <LetterField letters={language.letters} />
        <Mascot
          size={170}
          className="relative -mb-3 h-28 w-28 sm:h-42 sm:w-42"
          mood={thinking ? "think" : "happy"}
          talking={talking}
        />
        <div className="relative self-center pb-5">
          <h1 className="text-2xl font-extrabold sm:text-4xl">Chat with Mitthu</h1>
          <p className="mt-1 leading-snug text-white/85 sm:text-lg">
            Mitthu talks in {language.name}. Speak in any way you can.
          </p>
        </div>
      </section>

      <div className="flex min-h-40 flex-col gap-3" aria-live="polite">
        {lines.length === 0 && (
          <div className="flex flex-wrap gap-2.5">
            {STARTERS.map((starter, index) => (
              <button
                key={starter}
                type="button"
                onClick={() => send(starter)}
                disabled={thinking}
                style={{ animationDelay: `${index * 60}ms` }}
                className="min-h-12 rounded-full bg-white px-5 font-semibold ring-1 ring-line transition duration-200 animate-rise hover:ring-ink-soft active:scale-95 disabled:opacity-40"
              >
                {starter}
              </button>
            ))}
          </div>
        )}
        {lines.map((line, index) => (
          <ChatBubble
            key={index}
            line={line}
            language={profile.learnLanguage}
            active={speaker.speaking === line.content}
            spokenWord={speaker.spokenWord}
            onPlay={() => speaker.speak(line.content, profile.learnLanguage)}
          />
        ))}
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
          <MicButton
            stream={recorder.stream}
            busy={thinking}
            busyLabel="Mitthu is thinking…"
            onStart={startListening}
            onStop={recorder.stop}
          />
        </div>
      </div>
    </div>
  );
}

function TypingDots() {
  return (
    <div
      className="flex gap-1.5 self-start rounded-3xl rounded-bl-md bg-white px-5 py-5 ring-1 ring-line/70 animate-pop"
      role="status"
      aria-label="Mitthu is thinking"
    >
      {[0, 1, 2].map((dot) => (
        <span
          key={dot}
          className="h-2.5 w-2.5 rounded-full bg-ink-soft"
          style={{ animation: `equalize 0.5s ease-in-out ${dot * 0.15}s infinite alternate` }}
        />
      ))}
    </div>
  );
}
