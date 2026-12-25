"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/", label: "Home", emoji: "🏠" },
  { href: "/learn", label: "Words", emoji: "🔤" },
  { href: "/speak", label: "Speak", emoji: "🎤" },
  { href: "/story", label: "Story", emoji: "📖" },
  { href: "/buddy", label: "Buddy", emoji: "🦜" },
];

export function NavBar() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-3 z-40 mx-auto flex w-[min(94%,34rem)] justify-between rounded-3xl border-2 border-line bg-white p-2 shadow-[0_6px_0_var(--color-line)]"
    >
      {LINKS.map((link) => {
        const active = link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? "page" : undefined}
            className={`flex flex-1 flex-col items-center rounded-2xl py-1.5 font-display text-sm font-bold transition-colors ${
              active ? "bg-sun text-ink" : "text-ink-soft hover:bg-paper"
            }`}
          >
            <span className="text-2xl" aria-hidden>
              {link.emoji}
            </span>
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
