"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  Activity,
  BarChart3,
  Brain,
  Briefcase,
  Eye,
  FlaskConical,
  LayoutDashboard,
  LineChart,
  Search,
  Settings,
  Sparkles,
  TrendingUp,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/stocks", label: "Stocks", icon: Search },
  { href: "/predict", label: "AI Predict", icon: Brain },
  { href: "/technical", label: "Technical", icon: Activity },
  { href: "/sentiment", label: "Sentiment", icon: Sparkles },
  { href: "/portfolio", label: "Portfolio", icon: Briefcase },
  { href: "/backtest", label: "Backtest", icon: FlaskConical },
  { href: "/watchlist", label: "Watchlist", icon: Eye },
  { href: "/models", label: "Models", icon: BarChart3 },
  { href: "/settings", label: "Settings", icon: Settings },
];

interface SidebarProps {
  open?: boolean;
  onClose?: () => void;
}

export function Sidebar({ open, onClose }: SidebarProps) {
  const pathname = usePathname();

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 bg-black/60 z-40 lg:hidden"
          onClick={onClose}
        />
      )}
      <aside
        className={cn(
          "fixed top-0 left-0 z-50 h-full w-64 lg:w-72 glass-strong flex flex-col",
          "transition-transform duration-300 lg:translate-x-0 lg:static lg:z-auto",
          open ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex items-center justify-between p-6 border-b border-border">
          <Link href="/dashboard" className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-emerald/10">
              <TrendingUp className="h-5 w-5 text-emerald" />
            </div>
            <div>
              <span className="font-display font-bold text-lg text-gradient">
                AlphaMind
              </span>
              <span className="text-xs text-muted-foreground block">AI Intelligence</span>
            </div>
          </Link>
          {onClose && (
            <button onClick={onClose} className="lg:hidden p-1 text-muted-foreground">
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const isActive =
              pathname === item.href || pathname.startsWith(item.href + "/");
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={cn(
                  "relative flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all",
                  isActive
                    ? "bg-emerald/15 text-emerald border border-emerald/20 shadow-sm shadow-emerald/5"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/30"
                )}
              >
                <Icon className="h-4 w-4" />
                {item.label}
                {isActive && (
                  <motion.div
                    layoutId="sidebar-active"
                    className="absolute left-0 w-1 h-6 bg-emerald rounded-r-full"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-border">
          <div className="glass rounded-xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <LineChart className="h-4 w-4 text-cyan" />
              <span className="text-xs font-medium text-muted-foreground">Pro Tip</span>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Use AI Predict for ensemble model forecasts with explainability.
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}
