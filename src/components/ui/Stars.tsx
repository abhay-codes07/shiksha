import { Art } from "./Art";

type StarsProps = {
  earned: number;
  total?: number;
  size?: number;
};

/** A row of stars — the score a child sees instead of a percentage. */
export function Stars({ earned, total = 3, size = 52 }: StarsProps) {
  return (
    <div className="flex gap-1.5" role="img" aria-label={`${earned} out of ${total} stars`}>
      {Array.from({ length: total }, (_, index) => (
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
