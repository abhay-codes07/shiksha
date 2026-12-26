import type { CSSProperties } from "react";

const COLORS = ["#FF8A1F", "#0FA596", "#6B50FF", "#F0527A", "#FFC83D", "#2FA85A"];
const PIECES = 44;

/** A burst of paper confetti. Mount it (with a new `key`) to celebrate a win. */
export function Confetti() {
  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden" aria-hidden>
      {Array.from({ length: PIECES }, (_, index) => {
        // Pieces fan out by the golden angle, so they look scattered without any randomness.
        const angle = index * 2.4;
        const distance = 140 + (index % 7) * 55;
        const style = {
          left: "50%",
          top: "42%",
          width: 6 + (index % 3) * 3,
          height: index % 4 === 0 ? 8 : 14,
          borderRadius: index % 4 === 0 ? 99 : 2,
          backgroundColor: COLORS[index % COLORS.length],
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
