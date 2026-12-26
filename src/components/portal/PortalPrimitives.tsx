import type { ReactNode } from "react";
import { Icon } from "@/components/icons/Icon";
import { cn } from "@/lib/utils";
import type { Stat } from "@/lib/portal-data";

export function StatCard({ stat }: { stat: Stat }) {
  const tone =
    stat.tone === "positive"
      ? "text-emerald-400 bg-emerald-400/10"
      : stat.tone === "warning"
        ? "text-amber-400 bg-amber-400/10"
        : "text-white/60 bg-white/6";
  const iconName = stat.tone === "positive" ? "arrow-up-right" : stat.tone === "warning" ? "arrow-down" : "minus";
  return (
    <div className="rounded-2xl border border-white/8 bg-white/[0.035] p-5">
      <p className="text-xs font-medium uppercase tracking-[0.14em] text-white/45">{stat.label}</p>
      <p className="mt-3 text-3xl font-semibold tracking-tight text-white">{stat.value}</p>
      <p className={cn("mt-3 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium", tone)}>
        <Icon name={iconName} size={12} aria-hidden="true" />
        {stat.delta}
      </p>
    </div>
  );
}

export function Panel({
  title,
  subtitle,
  action,
  children,
  className,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("rounded-2xl border border-white/8 bg-white/[0.035]", className)}>
      <div className="flex items-start justify-between gap-4 border-b border-white/8 px-5 py-4">
        <div>
          <h2 className="text-base font-semibold text-white">{title}</h2>
          {subtitle && <p className="mt-1 text-xs text-white/50">{subtitle}</p>}
        </div>
        {action}
      </div>
      <div className="p-5">{children}</div>
    </section>
  );
}

export function StatusPill({ status }: { status: string }) {
  const s = status.toUpperCase();
  const cls =
    s.includes("CONFIRM") || s.includes("DELIVER") || s.includes("COMPLETE") || s.includes("PUBLISHED") || s.includes("PAID") || s.includes("ACTIVE")
      ? "bg-emerald-400/12 text-emerald-300 ring-emerald-400/20"
      : s.includes("PENDING") || s.includes("SEARCH") || s.includes("PACKED") || s.includes("ARRIV") || s.includes("IN_TRIP")
        ? "bg-amber-400/12 text-amber-300 ring-amber-400/20"
        : s.includes("CANCEL") || s.includes("REJECT") || s.includes("DRAFT") || s.includes("OFFLINE")
          ? "bg-rose-400/12 text-rose-300 ring-rose-400/20"
          : "bg-sky-400/12 text-sky-300 ring-sky-400/20";
  return (
    <span className={cn("inline-flex items-center rounded-full px-2.5 py-1 text-[10px] font-semibold tracking-wide ring-1 ring-inset", cls)}>
      {status.replace(/_/g, " ")}
    </span>
  );
}

export function SimpleTable({
  columns,
  rows,
}: {
  columns: string[];
  rows: (ReactNode[])[];
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[560px] text-left text-sm">
        <thead>
          <tr className="border-b border-white/8 text-[11px] uppercase tracking-[0.14em] text-white/40">
            {columns.map((c) => (
              <th key={c} className="pb-3 pr-4 font-medium">{c}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-white/6">
          {rows.map((row, i) => (
            <tr key={i} className="text-white/78">
              {row.map((cell, j) => (
                <td key={j} className="py-3 pr-4 align-middle">{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
