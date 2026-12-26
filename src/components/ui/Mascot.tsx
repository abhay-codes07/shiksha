type Mood = "happy" | "cheer" | "think";

type MascotProps = {
  mood?: Mood;
  /** Moves the beak, while Mitthu's voice is playing. */
  talking?: boolean;
  size?: number;
  className?: string;
};

/**
 * Mitthu the parrot: a rose-ringed parakeet, the green parrot of Indian gardens.
 * The parts that move (lid, wing, jaw) are animated in globals.css.
 */
export function Mascot({ mood = "happy", talking = false, size = 140, className = "" }: MascotProps) {
  return (
    <svg
      viewBox="0 0 200 200"
      width={size}
      height={size}
      className={`mitthu shrink-0 overflow-visible ${className}`}
      data-mood={mood}
      data-talking={talking}
      role="img"
      aria-label="Mitthu the parrot"
    >
      <g className="bird">
        {/* tail */}
        <path d="M66 126 L20 184 L40 182 L44 197 L96 152 Z" fill="#14653A" />
        <path d="M66 126 L20 184 L32 183 L80 138 Z" fill="#1E8A4F" />
        {/* feet */}
        <path d="M100 162 v14 m-8 0 h16 M126 160 v16 m-8 0 h16" stroke="#F08A24" strokeWidth="6" strokeLinecap="round" fill="none" />
        {/* body */}
        <path d="M118 20 C82 20 56 48 56 92 C56 138 80 168 112 168 C146 168 166 136 166 96 L166 70 C166 40 146 20 118 20 Z" fill="#33B265" />
        <path d="M166 92 C166 136 146 168 112 168 C104 168 97 166 90 162 C122 156 141 130 143 96 Z" fill="#A6E3A1" />
        <path d="M118 20 C94 20 75 32 65 52 C96 40 134 40 163 54 C156 33 140 20 118 20 Z" fill="#54CB82" />
        {/* the rose ring */}
        <path d="M58 82 C84 102 134 103 166 86 L166 95 C134 112 82 111 57 91 Z" fill="#F0527A" />
        {/* wing */}
        <g className="wing">
          <path d="M60 92 C84 86 112 102 114 128 C115 150 98 166 68 172 C58 150 54 118 60 92 Z" fill="#1E8A4F" />
          <path d="M64 124 C82 124 98 132 104 146 M65 146 C78 146 88 150 94 158" stroke="#14653A" strokeWidth="4" strokeLinecap="round" fill="none" />
        </g>
        {/* beak */}
        <g className="jaw">
          <path d="M152 82 C166 82 176 88 177 98 C168 105 157 101 152 93 Z" fill="#A81F2D" />
        </g>
        <path d="M150 50 C180 46 197 68 189 100 C184 89 172 85 152 87 Z" fill="#E93E4A" />
        <path d="M158 56 C174 56 184 66 186 80" stroke="#FF8A8F" strokeWidth="4" strokeLinecap="round" fill="none" />
        {/* eye */}
        <circle cx="128" cy="66" r="14" fill="#fff" />
        <circle cx={mood === "think" ? 130 : 132} cy={mood === "think" ? 60 : 67} r="8" fill="#12183A" />
        <circle cx={mood === "think" ? 133 : 135} cy={mood === "think" ? 57 : 63} r="2.8" fill="#fff" />
        <rect className="lid" x="112" y="50" width="32" height="32" rx="14" fill="#33B265" />
      </g>
    </svg>
  );
}
