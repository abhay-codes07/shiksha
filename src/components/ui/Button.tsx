import type { ButtonHTMLAttributes } from "react";

type Variant = "saffron" | "teal" | "grape" | "rose" | "sun" | "white";
type Size = "md" | "lg";

const VARIANTS: Record<Variant, string> = {
  saffron: "bg-saffron text-white shadow-[0_5px_0_var(--color-saffron-dark)]",
  teal: "bg-teal text-white shadow-[0_5px_0_var(--color-teal-dark)]",
  grape: "bg-grape text-white shadow-[0_5px_0_var(--color-grape-dark)]",
  rose: "bg-rose text-white shadow-[0_5px_0_var(--color-rose-dark)]",
  sun: "bg-sun text-ink shadow-[0_5px_0_var(--color-sun-dark)]",
  white: "bg-white text-ink border-2 border-line shadow-[0_5px_0_var(--color-line)]",
};

const SIZES: Record<Size, string> = {
  md: "px-5 py-2.5 text-base",
  lg: "px-8 py-4 text-xl",
};

/** The chunky button look, for use on links that should look like buttons. */
export function buttonStyles(variant: Variant = "saffron", size: Size = "md"): string {
  return `inline-flex items-center justify-center gap-2 rounded-2xl font-display font-bold transition-transform active:translate-y-1 active:shadow-none disabled:opacity-50 ${VARIANTS[variant]} ${SIZES[size]}`;
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
};

/** A chunky, pressable button: it sinks into its shadow when tapped. */
export function Button({
  variant = "saffron",
  size = "md",
  className = "",
  type = "button",
  ...props
}: ButtonProps) {
  return <button type={type} className={`${buttonStyles(variant, size)} ${className}`} {...props} />;
}
