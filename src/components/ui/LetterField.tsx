"use client";

import { useEffect, useRef, type CSSProperties } from "react";

/** Left %, top %, size in px, opacity. Placed by hand so letters frame the content. */
const PLACES = [
  [4, 8, 120, 0.16],
  [78, 4, 190, 0.2],
  [44, 62, 150, 0.1],
  [88, 58, 110, 0.18],
  [18, 58, 170, 0.12],
  [60, 12, 80, 0.14],
  [32, 2, 90, 0.12],
  [68, 74, 100, 0.16],
];

/**
 * Letters of a script drifting behind a `stage`. They lean away from the pointer, the near
 * (large) ones more than the far ones. `letters` is a list separated by spaces.
 */
export function LetterField({ letters }: { letters: string }) {
  const fieldRef = useRef<HTMLDivElement>(null);
  const glyphs = letters.split(" ");

  useEffect(() => {
    function lean(event: PointerEvent) {
      if (event.pointerType !== "mouse") return;
      fieldRef.current?.style.setProperty("--lean-x", String(event.clientX / window.innerWidth - 0.5));
      fieldRef.current?.style.setProperty("--lean-y", String(event.clientY / window.innerHeight - 0.5));
    }
    window.addEventListener("pointermove", lean);
    return () => window.removeEventListener("pointermove", lean);
  }, []);

  return (
    <div ref={fieldRef} className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {PLACES.map(([left, top, size, opacity], index) => {
        const depth = size / 5;
        return (
          <span
            key={`${glyphs[index % glyphs.length]}-${index}`}
            className="absolute transition-transform duration-700 ease-glide motion-reduce:transform-none"
            style={{
              left: `${left}%`,
              top: `${top}%`,
              transform: `translate(calc(var(--lean-x, 0) * ${-depth}px), calc(var(--lean-y, 0) * ${-depth}px))`,
            }}
          >
            <span className="block animate-pop" style={{ animationDelay: `${index * 60}ms` }}>
              <span
                className="block font-extrabold leading-none text-white"
                style={
                  {
                    fontSize: size,
                    opacity,
                    "--tilt": `${index % 2 ? 7 : -7}deg`,
                    "--drift-x": `${index % 2 ? -14 : 16}px`,
                    "--drift-y": `${index % 3 ? 18 : -18}px`,
                    animation: `drift ${9 + index}s ease-in-out infinite alternate`,
                  } as CSSProperties
                }
              >
                {glyphs[index % glyphs.length]}
              </span>
            </span>
          </span>
        );
      })}
    </div>
  );
}
