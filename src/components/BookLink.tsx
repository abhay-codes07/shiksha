import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { Art, tint } from "./ui";

export const BOOK_COLOR = "#1E62C4";

/** The wide tile that opens the textbook reader. `delay` (ms) lets it appear after the tiles above it. */
export function BookLink({ delay = 0 }: { delay?: number }) {
  return (
    <Link
      href="/book"
      className="group flex items-center gap-4 rounded-3xl p-4 transition duration-300 ease-glide animate-rise hover:-translate-y-1 hover:shadow-lift active:scale-[0.98] sm:gap-6 sm:px-6"
      style={{ backgroundColor: tint(BOOK_COLOR), animationDelay: `${delay}ms` }}
    >
      <Art
        emoji="📷"
        size={104}
        className="h-20 w-20 transition-transform duration-500 ease-spring group-hover:scale-115 group-hover:-rotate-6"
      />
      <span className="flex-1">
        <span className="block text-xl leading-tight font-extrabold sm:text-2xl" style={{ color: BOOK_COLOR }}>Snap your textbook</span>
        <span className="mt-1 block leading-snug text-ink-soft">Add photos of your pages and Mitthu reads them with you</span>
      </span>
      <ArrowRight className="shrink-0 text-ink-soft" aria-hidden />
    </Link>
  );
}
