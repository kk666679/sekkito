"use client";

import * as React from "react";
import { Icon } from "@/components/icons/Icon";
import { cn } from "@/lib/utils";

import * as CardUI from "@/components/ui/card";
import * as ChartUI from "@/components/ui/chart";
import * as EmptyUI from "@/components/ui/empty";
import * as SelectUI from "@/components/ui/select";
import * as SkeletonUI from "@/components/ui/skeleton";
import * as TabsUI from "@/components/ui/tabs";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  XAxis,
  YAxis,
} from "recharts";

export type ChartSeries = { key: string; label: string; color: string };

export type ChartPanelProps = {
  title: string;
  subtitle?: string;
  data: Record<string, unknown>[];
  series: ChartSeries[];
  xKey: string;
  type?: "line" | "bar" | "area";
  height?: number;
  loading?: boolean;
  empty?: string;
  actions?: React.ReactNode;
};

export function ChartPanel({
  title,
  subtitle,
  data,
  series,
  xKey,
  type = "line",
  height = 260,
  loading = false,
  empty = "No data available.",
  actions,
}: ChartPanelProps) {
  const config = React.useMemo(() => {
    const out: Record<string, { label: string; color: string }> = {};
    series.forEach((s) => {
      out[s.key] = { label: s.label, color: s.color };
    });
    return out;
  }, [series]);

  return (
    <CardUI.Card>
      <CardUI.CardHeader className="flex flex-row items-start justify-between gap-3 space-y-0">
        <div>
          <CardUI.CardTitle>{title}</CardUI.CardTitle>
          {subtitle ? <CardUI.CardPenerangan>{subtitle}</CardUI.CardPenerangan> : null}
        </div>
        {actions ? <div className="flex items-center gap-2">{actions}</div> : null}
      </CardUI.CardHeader>
      <CardUI.CardContent>
        {loading ? (
          <SkeletonUI.Skeleton className="h-[260px] w-full" />
        ) : data.length === 0 ? (
          <EmptyUI.Empty className="h-[260px] border-0">
            <EmptyUI.EmptyHeader>
              <EmptyUI.EmptyTitle>No analytics yet</EmptyUI.EmptyTitle>
              <EmptyUI.EmptyPenerangan>{empty}</EmptyUI.EmptyPenerangan>
            </EmptyUI.EmptyHeader>
          </EmptyUI.Empty>
        ) : (
          <ChartUI.ChartContainer config={config} className="aspect-auto w-full" style={{ height }}>
            {type === "bar" ? (
              <BarChart data={data}>
                <CartesianGrid vertical={false} />
                <XAxis dataKey={xKey} tickLine={false} axisLine={false} />
                <YAxis tickLine={false} axisLine={false} />
                {series.map((s) => (
                  <Bar key={s.key} dataKey={s.key} fill={`var(--color-${s.key})`} radius={4} />
                ))}
              </BarChart>
            ) : type === "area" ? (
              <AreaChart data={data}>
                <CartesianGrid vertical={false} />
                <XAxis dataKey={xKey} tickLine={false} axisLine={false} />
                <YAxis tickLine={false} axisLine={false} />
                {series.map((s) => (
                  <Area key={s.key} type="monotone" dataKey={s.key} stroke={`var(--color-${s.key})`} fill={`var(--color-${s.key})`} fillOpacity={0.18} />
                ))}
              </AreaChart>
            ) : (
              <LineChart data={data}>
                <CartesianGrid vertical={false} />
                <XAxis dataKey={xKey} tickLine={false} axisLine={false} />
                <YAxis tickLine={false} axisLine={false} />
                {series.map((s) => (
                  <Line key={s.key} type="monotone" dataKey={s.key} stroke={`var(--color-${s.key})`} strokeWidth={2} dot={false} />
                ))}
              </LineChart>
            )}
          </ChartUI.ChartContainer>
        )}
      </CardUI.CardContent>
    </CardUI.Card>
  );
}
