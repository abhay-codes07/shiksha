import type { CSSProperties } from "react";

const COLORS = ["#FF8A1F", "#12B5A6", "#7C5CFC", "#FF5C8A", "#FFC83D", "#2FA84F"];
const PIECES = 28;

/** A burst of paper confetti. Mount it (with a new `key`) to celebrate a win. */
export function Confetti() {
  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden" aria-hidden>
      {Array.from({ length: PIECES }, (_, index) => {
        // Spread pieces evenly around a circle so no randomness is needed at render time.
        const angle = (index / PIECES) * Math.PI * 2;
        const distance = 180 + (index % 4) * 70;
        const style = {
          left: "50%",
          top: "45%",
          backgroundColor: COLORS[index % COLORS.length],
          "--dx": `${Math.cos(angle) * distance}px`,
          "--dy": `${Math.sin(angle) * distance + 120}px`,
          animationDelay: `${(index % 5) * 40}ms`,
        } as CSSProperties;
        return (
          <span
            key={index}
            className="absolute h-3 w-2 rounded-sm animate-confetti"
            style={style}
          />
        );
      })}
    </div>
  );
}
