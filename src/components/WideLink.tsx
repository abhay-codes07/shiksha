import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { HomeText } from "./HomeText";
import { Art, tint } from "./ui";

type WideLinkProps = { href: string; emoji: string; title: string; note: string; color: string; delay?: number };

/** A tile as wide as the screen. `delay` (ms) lets it appear after the tiles above it. */
export function WideLink({ href, emoji, title, note, color, delay = 0 }: WideLinkProps) {
  return (
    <Link
      href={href}
      className="group flex items-center gap-4 rounded-3xl p-4 transition duration-300 ease-glide animate-rise hover:-translate-y-1 hover:shadow-lift active:scale-[0.98] sm:gap-6 sm:px-6"
      style={{ backgroundColor: tint(color), animationDelay: `${delay}ms` }}
    >
      <Art
        emoji={emoji}
        size={104}
        className="h-20 w-20 transition-transform duration-500 ease-spring group-hover:scale-115 group-hover:-rotate-6"
      />
      <span className="flex-1">
        <span className="block text-xl leading-tight font-extrabold sm:text-2xl" style={{ color }}><HomeText>{title}</HomeText></span>
        <span className="mt-1 block leading-snug text-ink-soft"><HomeText>{note}</HomeText></span>
      </span>
      <ArrowRight className="shrink-0 text-ink-soft" aria-hidden />
    </Link>
  );
}
