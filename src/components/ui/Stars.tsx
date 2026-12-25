type StarsProps = {
  earned: number;
  total?: number;
  size?: string;
};

/** A row of stars — the score a child sees instead of a percentage. */
export function Stars({ earned, total = 3, size = "text-4xl" }: StarsProps) {
  return (
    <div className={`flex gap-1 ${size}`} role="img" aria-label={`${earned} out of ${total} stars`}>
      {Array.from({ length: total }, (_, index) => (
        <span
          key={index}
          className={index < earned ? "animate-pop" : "opacity-25 grayscale"}
          style={{ animationDelay: `${index * 120}ms` }}
        >
          ⭐
        </span>
      ))}
    </div>
  );
}
