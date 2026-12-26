"use client";

import * as React from "react";
import { Icon } from "@/components/icons/Icon";
import { cn } from "@/lib/utils";
import type { KpiMetric } from "../types";

import * as BadgeUI from "@/components/ui/badge";
import * as CardUI from "@/components/ui/card";
import * as ChartUI from "@/components/ui/chart";
import * as SkeletonUI from "@/components/ui/skeleton";
import * as TooltipUI from "@/components/ui/tooltip";

import {
  Bar,
  BarChart,
  Line,
  LineChart,
  ResponsiveContainer,
} from "recharts";

function toneClass(tone?: KpiMetric["tone"]) {
  switch (tone) {
    case "positive":
      return "text-emerald-300 bg-emerald-400/10";
    case "warning":
      return "text-amber-300 bg-amber-400/10";
    case "danger":
      return "text-rose-300 bg-rose-400/10";
    default:
      return "text-white/60 bg-white/6";
  }
}

export function KpiCard({ metric, loading = false }: { metric: KpiMetric; loading?: boolean }) {
  if (loading) {
    return (
      <CardUI.Card className="p-5">
        <SkeletonUI.Skeleton className="h-4 w-24" />
        <SkeletonUI.Skeleton className="mt-4 h-8 w-20" />
        <SkeletonUI.Skeleton className="mt-3 h-3 w-28" />
      </CardUI.Card>
    );
  }

  const chartConfig = {
    value: { label: metric.label, color: "var(--color-primary, #B7FF3C)" },
  };

  return (
    <CardUI.Card className="overflow-hidden">
      <CardUI.CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-3">
          <div>
            <CardUI.CardPenerangan className="text-[11px] uppercase tracking-[0.14em]">{metric.label}</CardUI.CardPenerangan>
            <CardUI.CardTitle className="mt-2 text-2xl font-semibold tabular-nums">{metric.value}</CardUI.CardTitle>
          </div>
          <div className={cn("flex h-9 w-9 items-center justify-center rounded-lg", toneClass(metric.tone))}>
            <Icon name={metric.icon ?? "chart-bar"} size={16} aria-hidden="true" />
          </div>
        </div>
      </CardUI.CardHeader>
      <CardUI.CardContent className="pt-2">
        <div className="flex items-center justify-between gap-3">
          {metric.delta ? (
            <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium", toneClass(metric.tone))}>
              {metric.delta}
            </span>
          ) : null}
          {metric.hint ? <span className="text-[11px] text-white/40">{metric.hint}</span> : null}
        </div>
        {metric.series && metric.series.length > 1 ? (
          <div className="mt-3 h-12">
            <ChartUI.ChartContainer config={chartConfig} className="aspect-auto h-12">
              <LineChart data={metric.series.map((v, i) => ({ i, value: v }))}>
                <Line type="monotone" dataKey="value" stroke="var(--color-value)" strokeWidth={2} dot={false} />
              </LineChart>
            </ChartUI.ChartContainer>
          </div>
        ) : null}
      </CardUI.CardContent>
    </CardUI.Card>
  );
}

export function KpiGrid({ metrics, loading = false }: { metrics: KpiMetric[]; loading?: boolean }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {metrics.map((m) => (
        <KpiCard key={m.id} metric={m} loading={loading} />
      ))}
    </div>
  );
}

export function ProgressMetric({ label, value, max = 100, color }: { label: string; value: number; max?: number; color?: string }) {
  const pct = Math.min(100, Math.max(0, (value / max) * 100));
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-sm">
        <span className="text-white/70">{label}</span>
        <span className="font-medium text-white">{value}</span>
      </div>
      <div className="h-2 rounded-full bg-white/8">
        <div className="h-2 rounded-full" style={{ width: `${pct}%`, backgroundColor: color ?? "#B7FF3C" }} />
      </div>
    </div>
  );
}
