"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Briefcase, Plus, Trash2, Sparkles } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { AllocationPie } from "@/components/charts/AllocationPie";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { Skeleton, SkeletonTable } from "@/components/ui/Skeleton";
import type { AdvisorResponse, HoldingCreate, PortfolioSummary } from "@/types";
import { cn, formatCurrency, getChangeColor } from "@/lib/utils";

export default function PortfolioPage() {
  const queryClient = useQueryClient();
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ symbol: "", quantity: "", avg_buy_price: "" });

  const { data: portfolio, isLoading } = useQuery({
    queryKey: ["portfolio"],
    queryFn: () => apiFetch<PortfolioSummary>("/portfolio"),
  });

  const { data: advisor, isLoading: advisorLoading } = useQuery({
    queryKey: ["portfolio-advisor"],
    queryFn: () => apiFetch<AdvisorResponse>("/portfolio/advisor"),
  });

  const addMutation = useMutation({
    mutationFn: (payload: HoldingCreate) =>
      apiFetch("/portfolio/holdings", {
        method: "POST",
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["portfolio"] });
      queryClient.invalidateQueries({ queryKey: ["portfolio-advisor"] });
      setShowAdd(false);
      setForm({ symbol: "", quantity: "", avg_buy_price: "" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) =>
      apiFetch(`/portfolio/holdings/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["portfolio"] });
      queryClient.invalidateQueries({ queryKey: ["portfolio-advisor"] });
    },
  });

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    addMutation.mutate({
      symbol: form.symbol.toUpperCase(),
      quantity: parseFloat(form.quantity),
      avg_buy_price: parseFloat(form.avg_buy_price),
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <h1 className="font-display text-2xl lg:text-3xl font-bold">Portfolio</h1>
          <p className="text-muted-foreground mt-1">Manage holdings and get AI advice</p>
        </motion.div>
        <Button onClick={() => setShowAdd(!showAdd)}>
          <Plus className="h-4 w-4" />
          Add Holding
        </Button>
      </div>

      {showAdd && (
        <Card>
          <CardContent className="pt-6">
            <form onSubmit={handleAdd} className="grid sm:grid-cols-4 gap-4">
              <Input
                label="Symbol"
                placeholder="AAPL"
                value={form.symbol}
                onChange={(e) => setForm({ ...form, symbol: e.target.value.toUpperCase() })}
                required
              />
              <Input
                label="Quantity"
                type="number"
                placeholder="10"
                value={form.quantity}
                onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                required
              />
              <Input
                label="Avg Buy Price"
                type="number"
                placeholder="150.00"
                value={form.avg_buy_price}
                onChange={(e) => setForm({ ...form, avg_buy_price: e.target.value })}
                required
              />
              <div className="flex items-end">
                <Button type="submit" loading={addMutation.isPending} className="w-full">
                  Add
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {isLoading
          ? Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-24 rounded-2xl" />
            ))
          : [
              { label: "Total Value", value: formatCurrency(portfolio?.total_value ?? 0) },
              {
                label: "Total P&L",
                value: formatCurrency(portfolio?.total_pnl ?? 0),
                change: portfolio?.total_pnl_percent,
              },
              { label: "Risk Score", value: `${(portfolio?.risk_score ?? 0).toFixed(0)}/100` },
              {
                label: "Diversification",
                value: `${(portfolio?.diversification_score ?? 0).toFixed(0)}/100`,
              },
            ].map((stat) => (
              <Card key={stat.label}>
                <CardContent className="pt-6">
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                  <p
                    className={cn(
                      "font-display text-2xl font-bold mt-1",
                      stat.change !== undefined && getChangeColor(stat.change)
                    )}
                  >
                    {stat.value}
                  </p>
                  {stat.change !== undefined && (
                    <p className={cn("text-sm", getChangeColor(stat.change))}>
                      {stat.change >= 0 ? "+" : ""}{stat.change.toFixed(2)}%
                    </p>
                  )}
                </CardContent>
              </Card>
            ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>
              <Briefcase className="h-5 w-5 inline mr-2" />
              Holdings
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <SkeletonTable rows={3} />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-muted-foreground border-b border-border">
                      <th className="pb-3 text-left">Symbol</th>
                      <th className="pb-3 text-right">Qty</th>
                      <th className="pb-3 text-right">Avg Cost</th>
                      <th className="pb-3 text-right">Price</th>
                      <th className="pb-3 text-right">P&L</th>
                      <th className="pb-3 text-right">Weight</th>
                      <th className="pb-3 text-right"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {(portfolio?.holdings ?? []).map((h) => (
                      <tr key={h.id} className="border-b border-border/50">
                        <td className="py-3">
                          <p className="font-semibold">{h.symbol}</p>
                          <p className="text-xs text-muted-foreground">{h.company_name}</p>
                        </td>
                        <td className="py-3 text-right">{Number(h.quantity)}</td>
                        <td className="py-3 text-right">
                          {formatCurrency(Number(h.avg_buy_price))}
                        </td>
                        <td className="py-3 text-right">
                          {formatCurrency(h.current_price ?? 0)}
                        </td>
                        <td
                          className={cn(
                            "py-3 text-right font-medium",
                            getChangeColor(h.pnl_percent ?? 0)
                          )}
                        >
                          {formatCurrency(h.pnl ?? 0)}
                          <span className="text-xs block">
                            {(h.pnl_percent ?? 0).toFixed(2)}%
                          </span>
                        </td>
                        <td className="py-3 text-right">
                          {(h.weight ?? 0).toFixed(1)}%
                        </td>
                        <td className="py-3 text-right">
                          <button
                            onClick={() => deleteMutation.mutate(h.id)}
                            className="p-2 rounded-lg hover:bg-red-500/10 text-red-400"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {(portfolio?.holdings ?? []).length === 0 && (
                  <p className="text-center text-muted-foreground py-8">
                    No holdings yet. Add your first position above.
                  </p>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Allocation</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-[260px] w-full" />
            ) : (
              <AllocationPie data={portfolio?.allocation ?? []} />
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="glow-cyan">
        <CardHeader>
          <CardTitle>
            <Sparkles className="h-5 w-5 inline mr-2 text-cyan" />
            AI Portfolio Advisor
          </CardTitle>
        </CardHeader>
        <CardContent>
          {advisorLoading ? (
            <Skeleton className="h-32 w-full" />
          ) : advisor ? (
            <div className="space-y-6">
              <p className="text-muted-foreground leading-relaxed">
                {advisor.overall_assessment}
              </p>
              <div className="grid md:grid-cols-3 gap-4">
                <div>
                  <p className="text-sm font-medium mb-2">Diversification</p>
                  <ul className="space-y-1">
                    {advisor.diversification_suggestions.map((s, i) => (
                      <li key={i} className="text-sm text-muted-foreground flex gap-2">
                        <span className="text-emerald">•</span>{s}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="text-sm font-medium mb-2">Risk Reduction</p>
                  <ul className="space-y-1">
                    {advisor.risk_reduction_ideas.map((s, i) => (
                      <li key={i} className="text-sm text-muted-foreground flex gap-2">
                        <span className="text-cyan">•</span>{s}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="text-sm font-medium mb-2">Rebalancing</p>
                  <ul className="space-y-1">
                    {advisor.rebalancing_suggestions.map((s, i) => (
                      <li key={i} className="text-sm text-muted-foreground flex gap-2">
                        <span className="text-amber-400">•</span>{s}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="info">
                  Expected Volatility: {advisor.expected_volatility.toFixed(2)}%
                </Badge>
              </div>
            </div>
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}
