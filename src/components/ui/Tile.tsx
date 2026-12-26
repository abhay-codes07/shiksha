import type { ReactNode } from "react";
import { tint } from "@/lib/tint";
import { Art } from "./Art";

/** The look shared by the topic and story tiles; put it on a link or a button. */
export const tileClass =
  "group flex w-full flex-col items-start rounded-3xl p-4 text-left transition duration-300 ease-glide animate-rise hover:-translate-y-1 hover:shadow-lift active:scale-[0.97] sm:p-5";

export function tileStyle(color: string, index: number) {
  return {
    backgroundColor: tint(color),
    animationDelay: `${index * 45}ms`,
  };
}

export function TilePicture({ emoji }: { emoji: string }) {
  return (
    <Art
      emoji={emoji}
      size={112}
      className="h-22 w-22 self-end transition-transform duration-500 ease-spring group-hover:scale-112 group-hover:-rotate-6 sm:h-28 sm:w-28"
    />
  );
}

export function TileTitle({ color, children }: { color: string; children: ReactNode }) {
  return (
    <span className="mt-3 text-xl leading-tight font-extrabold sm:text-2xl" style={{ color }}>
      {children}
    </span>
  );
}
