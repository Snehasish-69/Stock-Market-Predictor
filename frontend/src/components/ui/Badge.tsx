import { cn } from "@/lib/utils";
import type { HTMLAttributes } from "react";

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: "default" | "success" | "danger" | "warning" | "info" | "outline";
}

const variants = {
  default: "bg-muted text-muted-foreground",
  success: "bg-emerald/15 text-emerald border border-emerald/20",
  danger: "bg-red-500/15 text-red-400 border border-red-500/20",
  warning: "bg-amber-500/15 text-amber-400 border border-amber-500/20",
  info: "bg-cyan/15 text-cyan border border-cyan/20",
  outline: "bg-transparent border border-border text-muted-foreground",
};

export function Badge({ className, variant = "default", children, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium",
        variants[variant],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}
