"use client";

import * as React from "react";
import Link from "next/link";
import { Icon } from "@/components/icons/Icon";
import { cn } from "@/lib/utils";
import type { QuickAction } from "../types";

import * as ButtonUI from "@/components/ui/button";
import * as CardUI from "@/components/ui/card";

export function QuickActions({ title = "Quick actions", actions }: { title?: string; actions: QuickAction[] }) {
  return (
    <CardUI.Card>
      <CardUI.CardHeader>
        <CardUI.CardTitle>{title}</CardUI.CardTitle>
        <CardUI.CardPenerangan>Shortcuts for common workflows.</CardUI.CardPenerangan>
      </CardUI.CardHeader>
      <CardUI.CardContent>
        <div className="grid gap-3 sm:grid-cols-2">
          {actions.map((a) => {
            const content = (
              <div className="flex items-start gap-3">
                <div
                  className={cn(
                    "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg",
                    a.tone === "danger"
                      ? "bg-rose-400/10 text-rose-300"
                      : a.tone === "secondary"
                        ? "bg-white/6 text-white/70"
                        : "bg-[#B7FF3C]/12 text-[#B7FF3C]"
                  )}
                >
                  <Icon name={a.icon ?? "plus"} size={17} aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-white">{a.label}</p>
                  {a.description ? <p className="mt-0.5 text-xs text-white/45">{a.description}</p> : null}
                </div>
              </div>
            );
            const cls = "group rounded-xl border border-white/8 bg-white/[0.02] p-4 text-left transition hover:bg-white/[0.05]";
            if (a.href) {
              return (
                <Link key={a.id} href={a.href} className={cls}>
                  {content}
                </Link>
              );
            }
            return (
              <button key={a.id} type="button" className={cls}>
                {content}
              </button>
            );
          })}
        </div>
      </CardUI.CardContent>
    </CardUI.Card>
  );
}

export function SectionHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h2 className="text-lg font-semibold text-white">{title}</h2>
        {subtitle ? <p className="mt-1 text-sm text-white/50">{subtitle}</p> : null}
      </div>
      {action ? <div className="flex items-center gap-2">{action}</div> : null}
    </div>
  );
}

export function EmptyState({
  title,
  description,
  icon = "search",
  action,
}: {
  title: string;
  description?: string;
  icon?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 bg-white/[0.02] px-6 py-12 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white/6 text-white/50">
        <Icon name={icon} size={22} aria-hidden="true" />
      </div>
      <h3 className="mt-4 text-base font-semibold text-white">{title}</h3>
      {description ? <p className="mt-2 max-w-sm text-sm text-white/50">{description}</p> : null}
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}
