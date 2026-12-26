"use client";

import { useEffect, useRef } from "react";

const SIZE = 160;
const BARS = 56;
const INNER_RADIUS = 56;
const LONGEST_BAR = 15;

/** A ring of bars that grow with the child's real voice, so they can see they are being heard. */
export function VoiceRing({ stream }: { stream: MediaStream }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const draw = canvas?.getContext("2d");
    if (!canvas || !draw) return;

    const audio = new AudioContext();
    const analyser = audio.createAnalyser();
    analyser.fftSize = 256;
    analyser.smoothingTimeConstant = 0.75;
    audio.createMediaStreamSource(stream).connect(analyser);
    const levels = new Uint8Array(analyser.frequencyBinCount);

    const scale = window.devicePixelRatio || 1;
    canvas.width = SIZE * scale;
    canvas.height = SIZE * scale;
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
        const bin = 2 + Math.min(bar, BARS - bar);
        const length = 3 + (levels[bin] / 255) ** 1.5 * LONGEST_BAR;
        const angle = (bar / BARS) * Math.PI * 2 + Math.PI / 2;
        draw.moveTo(Math.cos(angle) * INNER_RADIUS, Math.sin(angle) * INNER_RADIUS);
        draw.lineTo(Math.cos(angle) * (INNER_RADIUS + length), Math.sin(angle) * (INNER_RADIUS + length));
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
