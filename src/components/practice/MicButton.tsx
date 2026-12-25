"use client";

type MicButtonProps = {
  recording: boolean;
  busy: boolean;
  onStart: () => void;
  onStop: () => void;
};

/** Tap once to start talking, tap again to finish. */
export function MicButton({ recording, busy, onStart, onStop }: MicButtonProps) {
  const label = busy ? "Listening to you…" : recording ? "Tap when done" : "Tap and speak";

  return (
    <div className="flex flex-col items-center gap-2">
      <button
        type="button"
        onClick={recording ? onStop : onStart}
        disabled={busy}
        aria-label={label}
        className={`flex h-24 w-24 items-center justify-center rounded-full text-5xl text-white transition-transform active:scale-95 disabled:opacity-60 ${
          recording
            ? "bg-rose animate-pulse-ring"
            : "bg-grape shadow-[0_6px_0_var(--color-grape-dark)]"
        }`}
      >
        {busy ? "⏳" : recording ? "⏹️" : "🎤"}
      </button>
      <span className="font-display font-bold text-ink-soft">{label}</span>
    </div>
  );
}
