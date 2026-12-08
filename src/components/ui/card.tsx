import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("rounded-2xl border border-line bg-card shadow-[0_8px_30px_rgba(18,32,28,0.04)]", className)} {...props} />;
}

export function Badge({
  children,
  tone = "brand",
}: {
  children: ReactNode;
  tone?: "brand" | "warn" | "muted" | "good" | "accent";
}) {
  const map = {
    brand: "bg-brand/10 text-brand",
    warn: "bg-amber-100 text-amber-800",
    muted: "bg-black/5 text-muted",
    good: "bg-emerald-100 text-emerald-800",
    accent: "bg-accent/10 text-accent",
  };
  return <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${map[tone]}`}>{children}</span>;
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-xl bg-black/8", className)} />;
}
