import Image from "next/image";
import { artFile } from "@/lib/art";

type ArtProps = {
  emoji: string;
  size: number;
  className?: string;
};

/** A 3D picture for an emoji, so it looks the same on every phone. Decorative: name it in text. */
export function Art({ emoji, size, className = "" }: ArtProps) {
  return (
    <Image
      src={`/art/${artFile(emoji)}`}
      alt=""
      width={size}
      height={size}
      // The files are already small WebP pictures.
      unoptimized
      draggable={false}
      className={`shrink-0 select-none ${className}`}
    />
  );
}
