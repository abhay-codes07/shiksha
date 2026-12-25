"use client";

import { useState } from "react";
import { MicButton } from "@/components/practice/MicButton";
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

  const language = getLanguage(profile.learnLanguage);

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

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <Mascot size={90} mood={thinking ? "think" : speaker.speaking ? "cheer" : "happy"} />
        <div>
          <h1 className="text-3xl font-extrabold">Chat with Mitthu</h1>
          <p className="text-ink-soft">
            Mitthu talks in {language.name}. Speak in any way you can — Mitthu will help!
          </p>
        </div>
      </div>

      <div className="flex min-h-48 flex-col gap-3" aria-live="polite">
        {lines.length === 0 && (
          <div className="flex flex-wrap gap-2">
            {STARTERS.map((starter) => (
              <button
                key={starter}
                type="button"
                onClick={() => send(starter)}
                disabled={thinking}
                className="rounded-full border-2 border-line bg-white px-4 py-2 font-display font-bold transition-transform hover:-translate-y-0.5"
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
            playing={speaker.speaking === line.content}
            onPlay={() => speaker.speak(line.content, profile.learnLanguage)}
          />
        ))}
        {praise && !thinking && (
          <p className="self-end font-display font-bold text-leaf animate-pop">
            🌟 You spoke in {language.name}! Bonus star!
          </p>
        )}
        {thinking && <p className="font-display font-bold text-ink-soft">Mitthu is thinking… 💭</p>}
        {problem && <p className="font-semibold text-rose-dark">{problem}</p>}
      </div>

      <div className="sticky bottom-28 flex justify-center">
        <MicButton
          recording={recorder.recording}
          busy={thinking}
          onStart={startListening}
          onStop={recorder.stop}
        />
      </div>
    </div>
  );
}
