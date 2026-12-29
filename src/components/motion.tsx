"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { HomeText } from "./HomeText";
import { Card } from "./ui";

/** A number that rolls to its new value, so earning stars is something you can see happen. */
export function CountUp({ value }: { value: number }) {
  const [shown, setShown] = useState(value);

  useEffect(() => {
    if (shown === value) return;
    const began = performance.now();
    let frame = requestAnimationFrame(function roll(now) {
      const progress = Math.min(1, Math.max(0, (now - began) / 700));
      setShown(Math.round(shown + (value - shown) * (1 - (1 - progress) ** 3)));
      if (progress < 1) frame = requestAnimationFrame(roll);
    });
    return () => cancelAnimationFrame(frame);
    // Each roll starts from wherever the number is when `value` changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  return <span className="tabular-nums">{shown}</span>;
}

const CONFETTI_COLORS = ["#FF8A1F", "#0FA596", "#6B50FF", "#F0527A", "#FFC83D", "#2FA85A"];

/** A burst of paper confetti when it appears. */
export function Confetti() {
  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden" aria-hidden>
      {Array.from({ length: 44 }, (_, index) => {
        // Pieces fan out by the golden angle, so they look scattered without any randomness.
        const angle = index * 2.4;
        const distance = 140 + (index % 7) * 55;
        const isDot = index % 4 === 0;
        const style = {
          left: "50%",
          top: "42%",
          width: 6 + (index % 3) * 3,
          height: isDot ? 8 : 14,
          borderRadius: isDot ? 99 : 2,
          backgroundColor: CONFETTI_COLORS[index % CONFETTI_COLORS.length],
          "--dx": `${Math.round(Math.cos(angle) * distance)}px`,
          "--dy": `${Math.round(Math.sin(angle) * distance + 160)}px`,
          "--spin": `${(index % 2 ? 1 : -1) * (360 + index * 20)}deg`,
          animationDelay: `${(index % 6) * 25}ms`,
        } as CSSProperties;
        return <span key={index} className="absolute animate-confetti" style={style} />;
      })}
    </div>
  );
}

/** Left %, top %, size in px, opacity. Placed by hand so letters frame the content. */
const PLACES = [
  [4, 8, 120, 0.16], [78, 4, 190, 0.2], [44, 62, 150, 0.1], [88, 58, 110, 0.18],
  [18, 58, 170, 0.12], [60, 12, 80, 0.14], [32, 2, 90, 0.12], [68, 74, 100, 0.16],
];

/** Letters of a script (separated by spaces) drifting behind a `stage`, leaning away from the pointer. */
export function LetterField({ letters }: { letters: string }) {
  const fieldRef = useRef<HTMLDivElement>(null);
  const glyphs = letters.split(" ");

  useEffect(() => {
    function lean({ pointerType, clientX, clientY }: PointerEvent) {
      if (pointerType !== "mouse") return;
      fieldRef.current?.style.setProperty("--lean-x", String(clientX / window.innerWidth - 0.5));
      fieldRef.current?.style.setProperty("--lean-y", String(clientY / window.innerHeight - 0.5));
    }
    window.addEventListener("pointermove", lean);
    return () => window.removeEventListener("pointermove", lean);
  }, []);

  return (
    <div ref={fieldRef} className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {PLACES.map(([left, top, size, opacity], index) => {
        const glyph = glyphs[index % glyphs.length];
        const lean = (axis: string) => `calc(var(--lean-${axis}, 0) * ${-size / 5}px)`;
        const drift = {
          fontSize: size,
          opacity,
          "--tilt": `${index % 2 ? 7 : -7}deg`,
          "--drift-x": `${index % 2 ? -14 : 16}px`,
          "--drift-y": `${index % 3 ? 18 : -18}px`,
          animation: `drift ${9 + index}s ease-in-out infinite alternate`,
        } as CSSProperties;
        return (
          <span
            key={`${glyph}-${index}`}
            className="absolute transition-transform duration-700 ease-glide motion-reduce:transform-none"
            style={{ left: `${left}%`, top: `${top}%`, transform: `translate(${lean("x")}, ${lean("y")})` }}
          >
            <span className="block animate-pop" style={{ animationDelay: `${index * 60}ms` }}>
              <span className="block font-extrabold leading-none text-white" style={drift}>{glyph}</span>
            </span>
          </span>
        );
      })}
    </div>
  );
}

type MascotProps = { mood?: "happy" | "cheer" | "think"; talking?: boolean; size: number; className?: string };

/** Mitthu, a rose-ringed parakeet. The parts that move (lid, wing, jaw) are animated in globals.css. */
export function Mascot({ mood = "happy", talking = false, size, className = "" }: MascotProps) {
  const thinking = mood === "think";
  return (
    <svg
      viewBox="0 0 200 200"
      width={size}
      height={size}
      className={`mitthu shrink-0 overflow-visible ${className}`}
      data-mood={mood}
      data-talking={talking}
      role="img"
      aria-label="Mitthu the parrot"
    >
      <g className="bird">
        {/* tail */}
        <path d="M66 126 L20 184 L40 182 L44 197 L96 152 Z" fill="#14653A" />
        <path d="M66 126 L20 184 L32 183 L80 138 Z" fill="#1E8A4F" />
        {/* feet */}
        <path d="M100 162 v14 m-8 0 h16 M126 160 v16 m-8 0 h16" stroke="#F08A24" strokeWidth="6" strokeLinecap="round" fill="none" />
        {/* body */}
        <path d="M118 20 C82 20 56 48 56 92 C56 138 80 168 112 168 C146 168 166 136 166 96 L166 70 C166 40 146 20 118 20 Z" fill="#33B265" />
        <path d="M166 92 C166 136 146 168 112 168 C104 168 97 166 90 162 C122 156 141 130 143 96 Z" fill="#A6E3A1" />
        <path d="M118 20 C94 20 75 32 65 52 C96 40 134 40 163 54 C156 33 140 20 118 20 Z" fill="#54CB82" />
        {/* the rose ring */}
        <path d="M58 82 C84 102 134 103 166 86 L166 95 C134 112 82 111 57 91 Z" fill="#F0527A" />
        {/* wing */}
        <g className="wing">
          <path d="M60 92 C84 86 112 102 114 128 C115 150 98 166 68 172 C58 150 54 118 60 92 Z" fill="#1E8A4F" />
          <path d="M64 124 C82 124 98 132 104 146 M65 146 C78 146 88 150 94 158" stroke="#14653A" strokeWidth="4" strokeLinecap="round" fill="none" />
        </g>
        {/* beak */}
        <g className="jaw">
          <path d="M152 82 C166 82 176 88 177 98 C168 105 157 101 152 93 Z" fill="#A81F2D" />
        </g>
        <path d="M150 50 C180 46 197 68 189 100 C184 89 172 85 152 87 Z" fill="#E93E4A" />
        <path d="M158 56 C174 56 184 66 186 80" stroke="#FF8A8F" strokeWidth="4" strokeLinecap="round" fill="none" />
        {/* eye */}
        <circle cx="128" cy="66" r="14" fill="#fff" />
        <circle cx={thinking ? 130 : 132} cy={thinking ? 60 : 67} r="8" fill="#12183A" />
        <circle cx={thinking ? 133 : 135} cy={thinking ? 57 : 63} r="2.8" fill="#fff" />
        <rect className="lid" x="112" y="50" width="32" height="32" rx="14" fill="#33B265" />
      </g>
    </svg>
  );
}

export function LoadingMascot({ label }: { label: string }) {
  return (
    <div className="flex flex-col items-center gap-5 py-14 text-center animate-rise" role="status">
      <Mascot mood="think" size={150} />
      <p className="text-xl font-semibold text-ink-soft">{label}</p>
      <div className="flex w-full max-w-sm flex-col items-center gap-3" aria-hidden>
        <div className="skeleton h-4 w-full rounded-full" />
        <div className="skeleton h-4 w-2/3 rounded-full" />
      </div>
    </div>
  );
}

/** The end of a lesson or challenge. */
export function Celebration({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Card centered className="max-w-2xl gap-4 py-10!">
      <Confetti />
      <Mascot mood="cheer" size={170} />
      <h1 className="text-4xl font-extrabold"><HomeText>{title}</HomeText></h1>
      {children}
    </Card>
  );
}
