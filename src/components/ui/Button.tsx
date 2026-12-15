import { forwardRef, type ButtonHTMLAttributes } from "react";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "danger";
};

const variants = {
  primary: "bg-brand-600 text-surface shadow-sm shadow-brand-600/25 hover:bg-brand-700 active:bg-brand-800",
  secondary: "border border-brand-100 bg-surface text-brand-700 hover:border-brand-500 hover:bg-brand-50 active:bg-brand-100",
  ghost: "text-ink-600 hover:bg-surface-muted hover:text-ink-950 active:bg-line",
  danger: "bg-danger-600 text-surface shadow-sm shadow-danger-600/25 hover:bg-danger-700 active:bg-danger-700",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button({ className = "", variant = "primary", ...props }, ref) {
  return (
    <button
      ref={ref}
      className={`inline-flex min-h-10 items-center justify-center gap-2 rounded-control px-4 text-sm font-semibold transition-[background-color,border-color,color,box-shadow,transform] duration-200 ease-out active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 focus-visible:ring-offset-surface disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${className}`}
      {...props}
    />
  );
});
