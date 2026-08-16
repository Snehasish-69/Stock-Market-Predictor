"use client";

import Link from "next/link";
import { Sparkles, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { isTrialUserEmail } from "@/lib/auth";
import { useAuthStore } from "@/stores/auth-store";

export function TrialBanner() {
  const [dismissed, setDismissed] = useState(false);
  const user = useAuthStore((s) => s.user);

  const isTrialUser = isTrialUserEmail(user?.email);

  if (dismissed || !isTrialUser) return null;

  return (
    <div className="bg-gradient-to-r from-emerald/20 to-cyan/20 border-b border-emerald/30 px-4 py-3">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm">
          <Sparkles className="h-4 w-4 text-emerald shrink-0" />
          <span>
            <strong>Free Trial</strong> — You&apos;re exploring AlphaMind with a demo account.
            Create a permanent account to save your progress.
          </span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Link href="/register">
            <Button size="sm">Create Account</Button>
          </Link>
          <button
            onClick={() => setDismissed(true)}
            className="p-1.5 rounded-lg hover:bg-muted/30 text-muted-foreground"
            aria-label="Dismiss"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
