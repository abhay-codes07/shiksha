import Link from "next/link";
import { Art, buttonStyles, Card } from "@/components/ui";

export default function NotFound() {
  return (
    <Card centered className="max-w-lg gap-3">
      <Art emoji="🧭" size={96} />
      <h1 className="text-2xl font-bold">This page is not here</h1>
      <p className="text-lg text-ink-soft">Let us go back to where the fun is.</p>
      <Link href="/" className={`mt-2 ${buttonStyles()}`}>Go home</Link>
    </Card>
  );
}
