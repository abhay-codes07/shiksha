import type { ButtonHTMLAttributes } from "react";

type Variant = "primary" | "teal" | "ink" | "outline";
type Size = "md" | "lg";

const VARIANTS: Record<Variant, string> = {
  primary: "bg-saffron text-ink hover:bg-[#ff9a3d]",
  teal: "bg-teal text-white hover:bg-[#096a61]",
  ink: "bg-ink text-white hover:bg-[#20284f]",
  outline: "bg-white text-ink ring-1 ring-inset ring-line hover:ring-ink-soft",
};

const SIZES: Record<Size, string> = {
  md: "min-h-12 px-5 text-base",
  lg: "min-h-15 px-5 sm:px-7 text-xl",
};

/** The button look, for use on links that should look like buttons. */
export function buttonStyles(variant: Variant = "primary", size: Size = "md"): string {
  return `inline-flex items-center justify-center gap-2.5 rounded-2xl font-bold whitespace-nowrap transition duration-200 ease-glide active:scale-[0.96] disabled:pointer-events-none disabled:opacity-40 ${VARIANTS[variant]} ${SIZES[size]}`;
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
};

export function Button({
  variant = "primary",
  size = "md",
  className = "",
  type = "button",
  ...props
}: ButtonProps) {
  return <button type={type} className={`${buttonStyles(variant, size)} ${className}`} {...props} />;
}
