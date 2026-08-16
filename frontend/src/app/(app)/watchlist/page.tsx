"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { motion } from "framer-motion";
import { Eye, Plus, Star, Trash2 } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { Skeleton } from "@/components/ui/Skeleton";
import type { WatchlistCreate, WatchlistOut } from "@/types";
import { cn, formatCurrency, getChangeColor } from "@/lib/utils";

export default function WatchlistPage() {
  const queryClient = useQueryClient();
  const [symbol, setSymbol] = useState("");
  const [showAdd, setShowAdd] = useState(false);

  const { data: watchlist, isLoading } = useQuery({
    queryKey: ["watchlist"],
    queryFn: () => apiFetch<WatchlistOut[]>("/watchlist"),
  });

  const addMutation = useMutation({
    mutationFn: (payload: WatchlistCreate) =>
      apiFetch("/watchlist", {
        method: "POST",
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["watchlist"] });
      setSymbol("");
      setShowAdd(false);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => apiFetch(`/watchlist/${id}`, { method: "DELETE" }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["watchlist"] }),
  });

  const toggleFavorite = useMutation({
    mutationFn: ({ id, is_favorite }: { id: number; is_favorite: boolean }) =>
      apiFetch(`/watchlist/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ is_favorite }),
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["watchlist"] }),
  });

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (symbol.trim()) {
      addMutation.mutate({ symbol: symbol.toUpperCase(), ai_alert_enabled: true });
    }
  };

  const getAlertVariant = (status?: string | null) => {
    if (!status) return "default";
    if (status.toLowerCase().includes("bull")) return "success";
    if (status.toLowerCase().includes("bear")) return "danger";
    return "info";
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <h1 className="font-display text-2xl lg:text-3xl font-bold">Watchlist</h1>
          <p className="text-muted-foreground mt-1">Track stocks with AI alerts</p>
        </motion.div>
        <Button onClick={() => setShowAdd(!showAdd)}>
          <Plus className="h-4 w-4" />
          Add Symbol
        </Button>
      </div>

      {showAdd && (
        <Card>
          <CardContent className="pt-6">
            <form onSubmit={handleAdd} className="flex gap-4">
              <div className="flex-1">
                <Input
                  placeholder="Enter symbol (e.g. AAPL)"
                  value={symbol}
                  onChange={(e) => setSymbol(e.target.value.toUpperCase())}
                  required
                />
              </div>
              <Button type="submit" loading={addMutation.isPending}>Add</Button>
            </form>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>
            <Eye className="h-5 w-5 inline mr-2" />
            Your Watchlist ({watchlist?.length ?? 0})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : (
            <div className="space-y-2">
              {(watchlist ?? []).map((item, i) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="flex items-center justify-between p-4 rounded-xl bg-muted/20 border border-border/50 hover:border-emerald/20 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <button
                      onClick={() =>
                        toggleFavorite.mutate({
                          id: item.id,
                          is_favorite: !item.is_favorite,
                        })
                      }
                      className="text-muted-foreground hover:text-amber-400 transition-colors"
                    >
                      <Star
                        className={cn(
                          "h-5 w-5",
                          item.is_favorite && "fill-amber-400 text-amber-400"
                        )}
                      />
                    </button>
                    <Link href={`/stocks/${item.symbol}`} className="group">
                      <p className="font-semibold group-hover:text-emerald transition-colors">
                        {item.symbol}
                      </p>
                      <p className="text-xs text-muted-foreground">{item.company_name}</p>
                    </Link>
                  </div>

                  <div className="flex items-center gap-4">
                    {item.ai_alert_status && (
                      <Badge variant={getAlertVariant(item.ai_alert_status)}>
                        AI: {item.ai_alert_status}
                      </Badge>
                    )}
                    <div className="text-right">
                      <p className="font-medium">
                        {formatCurrency(item.current_price ?? 0)}
                      </p>
                      <p
                        className={cn(
                          "text-sm",
                          getChangeColor(item.change_percent ?? 0)
                        )}
                      >
                        {(item.change_percent ?? 0) >= 0 ? "+" : ""}
                        {(item.change_percent ?? 0).toFixed(2)}%
                      </p>
                    </div>
                    <button
                      onClick={() => deleteMutation.mutate(item.id)}
                      className="p-2 rounded-lg hover:bg-red-500/10 text-red-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </motion.div>
              ))}
              {(watchlist ?? []).length === 0 && (
                <p className="text-center text-muted-foreground py-12">
                  No symbols in your watchlist. Add one above.
                </p>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
