"use client";

import { LoaderCircle, Mic, Square } from "lucide-react";
import { VoiceRing } from "./VoiceRing";

type MicButtonProps = {
  /** The live microphone while recording, otherwise null. */
  stream: MediaStream | null;
  busy: boolean;
  busyLabel?: string;
  onStart: () => void;
  onStop: () => void;
};

/** Tap once to start talking, tap again to finish. */
export function MicButton({ stream, busy, busyLabel = "Listening to you…", onStart, onStop }: MicButtonProps) {
  const label = busy ? busyLabel : stream ? "Tap when done" : "Tap and speak";

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="relative">
        {stream && <VoiceRing stream={stream} />}
        {!stream && !busy && (
          <span className="absolute inset-0 rounded-full bg-grape animate-ripple" aria-hidden />
        )}
        <button
          type="button"
          onClick={stream ? onStop : onStart}
          disabled={busy}
          aria-label={label}
          className={`relative flex h-24 w-24 items-center justify-center rounded-full text-white shadow-lift transition duration-300 ease-spring hover:scale-105 active:scale-90 disabled:scale-90 disabled:opacity-70 ${
            stream ? "bg-rose" : "bg-grape"
          }`}
        >
          {busy ? (
            <LoaderCircle size={40} className="animate-spin" aria-hidden />
          ) : stream ? (
            <Square size={34} className="fill-current animate-pop" aria-hidden />
          ) : (
            <Mic size={42} aria-hidden />
          )}
        </button>
      </div>
      <span className="relative font-semibold text-ink-soft">{label}</span>
    </div>
  );
}
