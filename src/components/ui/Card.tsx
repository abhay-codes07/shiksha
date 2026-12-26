import type { HTMLAttributes } from "react";

/** The white panel most screens are built from. */
export function Card({ className = "", ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`rounded-3xl bg-white p-5 shadow-card ring-1 ring-line/70 sm:p-7 ${className}`}
      {...props}
    />
  );
}
