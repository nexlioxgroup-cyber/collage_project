import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-full text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand disabled:opacity-50 disabled:pointer-events-none",
  {
    variants: {
      variant: {
        default: "bg-brand text-white shadow-soft hover:bg-brand-dark",
        dark: "bg-brand-dark text-white hover:bg-black",
        outline: "border border-line bg-white text-foreground hover:border-brand/40 hover:bg-background",
        ghost: "text-foreground hover:bg-white/70",
        accent: "bg-accent text-white shadow-soft hover:opacity-90",
        soft: "bg-brand/10 text-brand hover:bg-brand/15",
        white: "bg-white text-brand-dark hover:bg-white/90",
      },
      size: {
        default: "h-11 px-5",
        sm: "h-9 px-3 text-xs",
        lg: "h-12 px-6 text-base",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

export function Button({
  className,
  variant,
  size,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & VariantProps<typeof buttonVariants>) {
  return <button className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}
