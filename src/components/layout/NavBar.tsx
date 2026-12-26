"use client";

import { BookOpen, House, MessageCircle, Mic, Shapes } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/", label: "Home", Icon: House },
  { href: "/learn", label: "Words", Icon: Shapes },
  { href: "/speak", label: "Speak", Icon: Mic },
  { href: "/story", label: "Story", Icon: BookOpen },
  { href: "/buddy", label: "Buddy", Icon: MessageCircle },
];

export function NavBar() {
  const pathname = usePathname();
  const current = LINKS.findIndex(({ href }) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href),
  );

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 mx-auto w-[min(94%,30rem)] rounded-3xl bg-ink p-1.5 shadow-lift"
      style={{ viewTransitionName: "site-dock" }}
    >
      <div className="relative grid grid-cols-5">
        {current >= 0 && (
          <span
            className="absolute inset-y-0 left-0 w-1/5 rounded-[1.1rem] bg-white transition-transform duration-500 ease-spring"
            style={{ transform: `translateX(${current * 100}%)` }}
            aria-hidden
          />
        )}
        {LINKS.map(({ href, label, Icon }, index) => (
          <Link
            key={href}
            href={href}
            aria-current={index === current ? "page" : undefined}
            className={`relative flex min-h-15 flex-col items-center justify-center gap-0.5 rounded-[1.1rem] text-sm font-semibold transition duration-300 active:scale-90 ${
              index === current ? "text-ink" : "text-white/75 hover:text-white"
            }`}
          >
            <Icon size={24} strokeWidth={index === current ? 2.6 : 2} aria-hidden />
            {label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
