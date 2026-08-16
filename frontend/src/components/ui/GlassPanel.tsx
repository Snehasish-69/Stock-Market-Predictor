import { cn } from "@/lib/utils";
import type { HTMLAttributes } from "react";

interface GlassPanelProps extends HTMLAttributes<HTMLDivElement> {
  glow?: "emerald" | "cyan" | "none";
}

export function GlassPanel({ className, glow = "none", children, ...props }: GlassPanelProps) {
  return (
    <div
      className={cn(
        "glass rounded-2xl",
        glow === "emerald" && "glow-emerald",
        glow === "cyan" && "glow-cyan",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
