"use client";

import { useEffect, useState } from "react";

const DURATION_MS = 700;

/** A number that rolls to its new value, so earning stars is something you can see happen. */
export function CountUp({ value }: { value: number }) {
  const [shown, setShown] = useState(value);

  useEffect(() => {
    if (shown === value) return;
    const began = performance.now();
    let frame = requestAnimationFrame(function roll(now) {
      const progress = Math.min(1, Math.max(0, (now - began) / DURATION_MS));
      setShown(Math.round(shown + (value - shown) * (1 - (1 - progress) ** 3)));
      if (progress < 1) frame = requestAnimationFrame(roll);
    });
    return () => cancelAnimationFrame(frame);
    // Each roll starts from wherever the number is when `value` changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  return <span className="tabular-nums">{shown}</span>;
}
