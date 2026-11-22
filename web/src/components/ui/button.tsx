import type { ButtonHTMLAttributes, AnchorHTMLAttributes } from "react";
import { cx } from "@/lib/cx";

export type ButtonVariant = "primary" | "accent" | "outline" | "ghost";
export type ButtonSize = "sm" | "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-1 rounded-pill border-2 text-center font-semibold transition-[background-color,color,border-color,box-shadow,transform] duration-150 ease-snappy select-none disabled:cursor-not-allowed disabled:opacity-60 active:translate-y-px";

const variants: Record<ButtonVariant, string> = {
  primary:
    "border-primary bg-primary text-fg-on-primary hover:border-primary-hover hover:bg-primary-hover active:bg-primary-active",
  accent:
    "border-accent bg-accent text-fg-on-accent hover:shadow-hard-accent hover:-translate-y-0.5 hover:-translate-x-0.5 active:translate-x-0 active:translate-y-0 active:shadow-none",
  outline: "border-border-strong bg-transparent text-fg hover:bg-fg hover:text-bg",
  ghost: "border-transparent bg-transparent text-fg hover:bg-surface-muted",
};

const sizes: Record<ButtonSize, string> = {
  sm: "h-5 px-2 text-sm whitespace-nowrap",
  md: "min-h-6 px-3 py-0.5 text-base whitespace-nowrap",
  lg: "min-h-7 px-3 py-1 text-base sm:whitespace-nowrap md:px-4 md:text-lg",
};

export function buttonClasses(
  variant: ButtonVariant = "primary",
  size: ButtonSize = "md",
  className?: string,
) {
  return cx(base, variants[variant], sizes[size], className);
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
};

export function Button({ variant, size, className, type = "button", ...props }: ButtonProps) {
  return <button type={type} className={buttonClasses(variant, size, className)} {...props} />;
}

type LinkButtonProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
};

export function LinkButton({ variant, size, className, ...props }: LinkButtonProps) {
  return <a className={buttonClasses(variant, size, className)} {...props} />;
}
