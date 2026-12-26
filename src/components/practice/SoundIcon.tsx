import { LoaderCircle, Volume2 } from "lucide-react";

type SoundIconProps = {
  /** Playing or still loading. */
  active: boolean;
  /** The sound can be heard now. */
  sounding: boolean;
  size?: number;
};

/** A speaker that turns into a spinner while a sound loads and moving bars while it plays. */
export function SoundIcon({ active, sounding, size = 24 }: SoundIconProps) {
  if (!active) return <Volume2 size={size} aria-hidden />;
  if (!sounding) return <LoaderCircle size={size} className="animate-spin" aria-hidden />;
  return (
    <span className="flex items-center justify-center gap-[12%]" style={{ width: size, height: size }} aria-hidden>
      {[0.42, 0.3, 0.5, 0.36].map((seconds, index) => (
        <span
          key={index}
          className="h-4/5 w-[14%] rounded-full bg-current"
          style={{ animation: `equalize ${seconds}s ease-in-out infinite alternate` }}
        />
      ))}
    </span>
  );
}
