import Link from "next/link";
import { Art } from "@/components/ui/Art";
import { buttonStyles } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

export default function NotFound() {
  return (
    <Card className="mx-auto flex w-full max-w-lg flex-col items-center gap-3 text-center animate-rise">
      <Art emoji="🧭" size={96} />
      <h1 className="text-2xl font-bold">This page is not here</h1>
      <p className="text-lg text-ink-soft">Let us go back to where the fun is.</p>
      <Link href="/" className={`mt-2 ${buttonStyles()}`}>
        Go home
      </Link>
    </Card>
  );
}
