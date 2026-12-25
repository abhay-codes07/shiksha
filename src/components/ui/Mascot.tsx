type Mood = "happy" | "cheer" | "think";

type MascotProps = {
  mood?: Mood;
  size?: number;
  className?: string;
};

const MOUTHS: Record<Mood, string> = {
  happy: "M84 96 Q100 110 116 96",
  cheer: "M82 94 Q100 122 118 94 Z",
  think: "M88 102 Q100 98 112 102",
};

/** Mitthu the parrot — the friend who guides the child through every screen. */
export function Mascot({ mood = "happy", size = 140, className = "" }: MascotProps) {
  return (
    <svg
      viewBox="0 0 200 200"
      width={size}
      height={size}
      className={className}
      role="img"
      aria-label="Mitthu the parrot"
    >
      {/* tail and body */}
      <path d="M70 150 Q60 190 84 196 Q92 170 96 150 Z" fill="#12B5A6" />
      <ellipse cx="100" cy="120" rx="52" ry="58" fill="#2FA84F" />
      <ellipse cx="100" cy="136" rx="32" ry="36" fill="#C9F2A6" />
      {/* wings */}
      <path d="M48 110 Q28 140 52 162 Q62 136 58 112 Z" fill="#1E8C3F" />
      <path d="M152 110 Q172 140 148 162 Q138 136 142 112 Z" fill="#1E8C3F" />
      {/* head crest */}
      <path d="M92 60 Q88 34 104 40 Q100 26 118 34 Q112 48 110 62 Z" fill="#FF5C8A" />
      {/* face */}
      <circle cx="80" cy="84" r="13" fill="#fff" />
      <circle cx="120" cy="84" r="13" fill="#fff" />
      <circle cx="82" cy="86" r="6" fill="#2B2140" />
      <circle cx="118" cy="86" r="6" fill="#2B2140" />
      <circle cx="84" cy="83" r="2" fill="#fff" />
      <circle cx="120" cy="83" r="2" fill="#fff" />
      <circle cx="66" cy="100" r="7" fill="#FF8A1F" opacity="0.45" />
      <circle cx="134" cy="100" r="7" fill="#FF8A1F" opacity="0.45" />
      {/* beak */}
      <path d="M90 90 Q100 82 110 90 Q104 104 100 106 Q96 104 90 90 Z" fill="#FF8A1F" />
      <path
        d={MOUTHS[mood]}
        fill={mood === "cheer" ? "#E5484D" : "none"}
        stroke="#2B2140"
        strokeWidth="3"
        strokeLinecap="round"
      />
      {/* feet */}
      <path d="M86 176 v10 M80 186 h12 M114 176 v10 M108 186 h12" stroke="#FF8A1F" strokeWidth="5" strokeLinecap="round" />
    </svg>
  );
}
