import { Check, RotateCcw } from "lucide-react";
import Image from "next/image";
import { ViewTransition, type ButtonHTMLAttributes, type HTMLAttributes, type ReactNode } from "react";
import { artFile } from "@/content/art";
import { HomeText } from "./HomeText";

/** Wraps a screen so moving between screens glides instead of jumping. Use it in page files. */
export function Page({ children }: { children: ReactNode }) {
  return <ViewTransition enter="page" exit="page" default="none"><div>{children}</div></ViewTransition>;
}

/** A 3D picture for an emoji, so it looks the same on every phone. Decorative: name it in text. */
export function Art({ emoji, size, className = "" }: { emoji: string; size: number; className?: string }) {
  return (
    <Image
      src={`/art/${artFile(emoji)}`}
      alt=""
      width={size}
      height={size}
      unoptimized // The files are already small WebP pictures.
      draggable={false}
      className={`shrink-0 select-none ${className}`}
    />
  );
}

const VARIANTS = {
  primary: "bg-saffron text-ink hover:bg-[#ff9a3d]",
  teal: "bg-teal text-white hover:bg-[#096a61]",
  ink: "bg-ink text-white hover:bg-[#20284f]",
  outline: "bg-white text-ink ring-1 ring-inset ring-line hover:ring-ink-soft",
};
const SIZES = { md: "min-h-12 px-5 text-base", lg: "min-h-15 px-5 sm:px-7 text-xl" };
type ButtonLook = { variant?: keyof typeof VARIANTS; size?: keyof typeof SIZES };

/** The button look, for use on links that should look like buttons. */
export function buttonStyles({ variant = "primary", size = "md" }: ButtonLook = {}): string {
  return `inline-flex items-center justify-center gap-2.5 rounded-2xl font-bold whitespace-nowrap transition duration-200 ease-glide active:scale-[0.96] disabled:pointer-events-none disabled:opacity-40 ${VARIANTS[variant]} ${SIZES[size]}`;
}

export function Button({ variant, size, className = "", ...props }: ButtonHTMLAttributes<HTMLButtonElement> & ButtonLook) {
  return <button type="button" className={`${buttonStyles({ variant, size })} ${className}`} {...props} />;
}

/** The white panel most screens are built from; `centered` makes it a message in the middle of the screen. */
export function Card({ centered, className = "", ...props }: HTMLAttributes<HTMLDivElement> & { centered?: boolean }) {
  const layout = centered ? "mx-auto flex w-full flex-col items-center text-center animate-rise" : "";
  return <div className={`rounded-3xl bg-white p-5 shadow-card ring-1 ring-line/70 sm:p-7 ${layout} ${className}`} {...props} />;
}

export function ErrorNote({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <Card centered className="max-w-lg gap-3" role="alert">
      <Art emoji="🙈" size={96} />
      <h1 className="text-2xl font-bold">That did not work</h1>
      <p className="text-lg text-ink-soft">{message}</p>
      <Button onClick={onRetry} className="mt-2"><RotateCcw size={20} aria-hidden /> Try again</Button>
    </Card>
  );
}

/** The score a child sees instead of a percentage. */
export function Stars({ earned, size = 52 }: { earned: number; size?: number }) {
  return (
    <div className="flex gap-1.5" role="img" aria-label={`${earned} out of 3 stars`}>
      {[0, 1, 2].map((index) => (
        <span
          key={index}
          className={index < earned ? "animate-star" : "opacity-25 grayscale"}
          style={{ animationDelay: `${index * 140}ms` }}
        >
          <Art emoji="⭐" size={size} />
        </span>
      ))}
    </div>
  );
}

/** A bar in equal parts, filled up to and including `reached`. */
export function Segments({ total, reached, color }: { total: number; reached: number; color?: string }) {
  return Array.from({ length: total }, (_, index) => (
    <span key={index} className="h-1.5 flex-1 overflow-hidden rounded-full bg-line">
      <span
        className={`block h-full origin-left rounded-full transition-transform duration-500 ease-glide ${color ? "" : "bg-accent"}`}
        style={{ backgroundColor: color, transform: `scaleX(${index <= reached ? 1 : 0})` }}
      />
    </span>
  ));
}

/** A clear pastel of a colour, for panels behind pictures. Works out the same strength for every hue. */
export const tint = (color: string) => `oklch(from ${color} 0.94 0.045 h)`;

/** The look shared by the topic and story tiles; put it on a link or a button. */
export const tile = (color: string, index: number) => ({
  className:
    "group relative flex w-full flex-col items-start rounded-3xl p-4 text-left transition duration-300 ease-glide animate-rise hover:-translate-y-1 hover:shadow-lift active:scale-[0.97] sm:p-5",
  style: { backgroundColor: tint(color), animationDelay: `${index * 45}ms` },
});

/** The tick on a tile whose task has been finished. */
export function DoneBadge() {
  return (
    <span className="absolute top-4 left-4 flex items-center gap-1 rounded-full bg-leaf py-1 pr-2.5 pl-2 text-sm font-bold text-white animate-pop">
      <Check size={16} strokeWidth={3} aria-hidden /> Done
    </span>
  );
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

export function TileTitle({ color, children }: { color: string; children: string }) {
  return <span className="mt-3 text-xl leading-tight font-extrabold sm:text-2xl" style={{ color }}><HomeText>{children}</HomeText></span>;
}
