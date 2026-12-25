import type { HTMLAttributes } from "react";

/** The white rounded panel most screens are built from. */
export function Card({ className = "", ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`rounded-3xl border-2 border-line bg-white p-6 shadow-[0_6px_0_var(--color-line)] ${className}`}
      {...props}
    />
  );
}
