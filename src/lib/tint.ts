/** A clear pastel of a colour, for panels behind pictures. Works out the same strength for every hue. */
export function tint(color: string): string {
  return `oklch(from ${color} 0.94 0.045 h)`;
}
