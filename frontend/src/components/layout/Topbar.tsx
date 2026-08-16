"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut, Menu, Search, User } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { MarketNotifications } from "@/components/layout/MarketNotifications";
import { Input } from "@/components/ui/Input";
import { useAuthStore } from "@/stores/auth-store";

interface TopbarProps {
  onMenuClick?: () => void;
}

export function Topbar({ onMenuClick }: TopbarProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/stocks/${searchQuery.trim().toUpperCase()}`);
      setSearchQuery("");
    }
  };

  const handleLogout = async () => {
    await logout();
    router.push("/login");
  };

  return (
    <header className="sticky top-0 z-30 glass-strong border-b border-border/80 backdrop-blur-xl">
      <div className="flex items-center justify-between px-4 sm:px-5 lg:px-8 h-16 gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={onMenuClick}
            className="lg:hidden p-2 rounded-lg hover:bg-muted/30 text-muted-foreground"
          >
            <Menu className="h-5 w-5" />
          </button>
          <form onSubmit={handleSearch} className="hidden sm:block w-64 lg:w-80">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search stocks (e.g. AAPL)"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[var(--input-bg)] border border-border/80 text-sm text-black placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald/40"
              />
            </div>
          </form>
        </div>

        <div className="flex items-center gap-2">
          <MarketNotifications />

          <div className="hidden sm:flex items-center gap-3 px-3 py-1.5 rounded-xl bg-muted/30">
            <div className="h-8 w-8 rounded-full bg-emerald/20 flex items-center justify-center">
              <User className="h-4 w-4 text-emerald" />
            </div>
            <div className="text-sm">
              <p className="font-medium text-foreground leading-none">
                {user?.full_name || user?.username || "User"}
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">{user?.email}</p>
            </div>
          </div>

          <Button variant="ghost" size="sm" onClick={handleLogout}>
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:inline">Logout</span>
          </Button>
        </div>
      </div>
    </header>
  );
}
