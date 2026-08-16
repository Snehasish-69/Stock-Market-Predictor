"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";
import { TrialBanner } from "@/components/layout/TrialBanner";
import { FloatingChatbot } from "@/components/chat/FloatingChatbot";
import { Skeleton } from "@/components/ui/Skeleton";
import { useAuthStore } from "@/stores/auth-store";
import { getAccessToken } from "@/lib/api";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const router = useRouter();
  const isLoading = useAuthStore((s) => s.isLoading);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  useEffect(() => {
    if (!isLoading) {
      const token = getAccessToken();
      if (!token && !isAuthenticated) {
        router.replace("/login");
      }
    }
  }, [isLoading, isAuthenticated, router]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="space-y-4 w-64">
          <Skeleton className="h-8 w-full" />
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-32 w-full" />
        </div>
      </div>
    );
  }

  if (!getAccessToken() && !isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen flex">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex-1 flex flex-col min-w-0">
        <Topbar onMenuClick={() => setSidebarOpen(true)} />
        <TrialBanner />
        <main className="flex-1 p-4 sm:p-5 lg:p-8 overflow-auto">
          {children}
        </main>
        <FloatingChatbot />
      </div>
    </div>
  );
}
