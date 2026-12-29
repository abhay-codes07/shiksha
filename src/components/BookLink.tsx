import { WideLink } from "./WideLink";

export const BOOK_COLOR = "#1E62C4";

/** Opens the textbook reader. */
export function BookLink({ delay }: { delay?: number }) {
  return (
    <WideLink
      href="/book"
      emoji="📷"
      title="Snap your textbook"
      note="Add photos of your pages and Mitthu reads them with you"
      color={BOOK_COLOR}
      delay={delay}
    />
  );
}
