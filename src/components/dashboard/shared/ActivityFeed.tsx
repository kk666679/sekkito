"use client";

import * as React from "react";
import { Icon } from "@/components/icons/Icon";
import { cn } from "@/lib/utils";
import type { ActivityItem } from "../types";

import * as AvatarUI from "@/components/ui/avatar";
import * as BadgeUI from "@/components/ui/badge";
import * as CardUI from "@/components/ui/card";
import * as ScrollAreaUI from "@/components/ui/scroll-area";
import * as SeparatorUI from "@/components/ui/separator";

function toneColor(tone?: ActivityItem["tone"]) {
  switch (tone) {
    case "positive":
      return "bg-emerald-400 text-emerald-400";
    case "warning":
      return "bg-amber-400 text-amber-400";
    case "danger":
      return "bg-rose-400 text-rose-400";
    default:
      return "bg-sky-400 text-sky-400";
  }
}

export function ActivityFeed({
  title = "Activity",
  subtitle,
  items,
  maxHeight = 360,
}: {
  title?: string;
  subtitle?: string;
  items: ActivityItem[];
  maxHeight?: number;
}) {
  return (
    <CardUI.Card>
      <CardUI.CardHeader>
        <CardUI.CardTitle>{title}</CardUI.CardTitle>
        {subtitle ? <CardUI.CardPenerangan>{subtitle}</CardUI.CardPenerangan> : null}
      </CardUI.CardHeader>
      <CardUI.CardContent>
        <ScrollAreaUI.ScrollArea style={{ height: maxHeight }}>
          <div className="space-y-4 pr-3">
            {items.map((item, idx) => (
              <div key={item.id} className="flex gap-3">
                <div className="flex flex-col items-center">
                  <div className={cn("flex h-8 w-8 items-center justify-center rounded-full bg-white/6", toneColor(item.tone).split(" ")[1])}>
                    <Icon name={item.icon ?? "activity"} size={15} className={toneColor(item.tone).split(" ")[1]} aria-hidden="true" />
                  </div>
                  {idx < items.length - 1 ? <SeparatorUI.Separator orientation="vertical" className="mt-2 h-full min-h-6 bg-white/8" /> : null}
                </div>
                <div className="min-w-0 flex-1 pb-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-medium text-white">{item.title}</p>
                      {item.description ? <p className="mt-1 text-xs text-white/50">{item.description}</p> : null}
                    </div>
                    <span className="shrink-0 text-[11px] text-white/35">{item.time}</span>
                  </div>
                  {item.actor ? (
                    <div className="mt-2 flex items-center gap-2">
                      <AvatarUI.Avatar className="h-5 w-5">
                        <AvatarUI.AvatarFallback className="bg-white/10 text-[9px] text-white">
                          {item.actor.split(" ").map((p) => p[0]).slice(0, 2).join("")}
                        </AvatarUI.AvatarFallback>
                      </AvatarUI.Avatar>
                      <span className="text-[11px] text-white/45">{item.actor}</span>
                      <BadgeUI.Badge variant="outline" className="h-4 px-1.5 text-[9px]">
                        {item.tone ?? "info"}
                      </BadgeUI.Badge>
                    </div>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        </ScrollAreaUI.ScrollArea>
      </CardUI.CardContent>
    </CardUI.Card>
  );
}
