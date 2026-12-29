"use client";

import { LoaderCircle, Mic, Square } from "lucide-react";
import { useEffect, useId, useRef } from "react";
import { HomeText } from "./HomeText";

const SIZE = 160;
const BARS = 56;
const INNER_RADIUS = 56;

/** A ring of bars that grow with the child's real voice, so they can see they are being heard. */
function VoiceRing({ stream }: { stream: MediaStream }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const draw = canvas.getContext("2d");
    if (!draw) return;

    const audio = new AudioContext();
    const analyser = audio.createAnalyser();
    analyser.fftSize = 256;
    analyser.smoothingTimeConstant = 0.75;
    audio.createMediaStreamSource(stream).connect(analyser);
    const levels = new Uint8Array(analyser.frequencyBinCount);

    const scale = window.devicePixelRatio || 1;
    canvas.width = canvas.height = SIZE * scale;
    draw.scale(scale, scale);
    draw.translate(SIZE / 2, SIZE / 2);
    draw.lineCap = "round";
    draw.lineWidth = 4;
    draw.strokeStyle = "#d42a5b";

    let frame = requestAnimationFrame(function paint() {
      analyser.getByteFrequencyData(levels);
      draw.clearRect(-SIZE / 2, -SIZE / 2, SIZE, SIZE);
      draw.beginPath();
      for (let bar = 0; bar < BARS; bar++) {
        // Voices sit in the low bins; mirror them so the ring is balanced left and right.
        const level = levels[2 + Math.min(bar, BARS - bar)] / 255;
        const outer = INNER_RADIUS + 3 + level ** 1.5 * 15;
        const angle = (bar / BARS) * Math.PI * 2 + Math.PI / 2;
        draw.moveTo(Math.cos(angle) * INNER_RADIUS, Math.sin(angle) * INNER_RADIUS);
        draw.lineTo(Math.cos(angle) * outer, Math.sin(angle) * outer);
      }
      draw.stroke();
      frame = requestAnimationFrame(paint);
    });
    return () => {
      cancelAnimationFrame(frame);
      void audio.close();
    };
  }, [stream]);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-pop"
      style={{ width: SIZE, height: SIZE }}
      aria-hidden
    />
  );
}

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
  const labelId = useId();
  const label = busy ? busyLabel : stream ? "Tap when done" : "Tap and speak";
  return (
    <div className="flex flex-col items-center gap-6">
      <div className="relative">
        {stream && <VoiceRing stream={stream} />}
        {!stream && !busy && <span className="absolute inset-0 rounded-full bg-grape animate-ripple" aria-hidden />}
        <button
          type="button"
          onClick={stream ? onStop : onStart}
          disabled={busy}
          aria-labelledby={labelId}
          className={`relative flex h-24 w-24 items-center justify-center rounded-full text-white shadow-lift transition duration-300 ease-spring hover:scale-105 active:scale-90 disabled:scale-90 disabled:opacity-70 ${
            stream ? "bg-rose" : "bg-grape"
          }`}
        >
          {busy ? <LoaderCircle size={40} className="animate-spin" aria-hidden />
            : stream ? <Square size={34} className="fill-current animate-pop" aria-hidden />
            : <Mic size={42} aria-hidden />}
        </button>
      </div>
      <span id={labelId} className="relative max-w-36 text-center font-semibold text-ink-soft"><HomeText>{label}</HomeText></span>
    </div>
  );
}
