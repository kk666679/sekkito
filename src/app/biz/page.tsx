"use client";
import { Icon } from "@/components/icons/Icon";
import Link from "next/link";

import { useEffect, useMemo, useState } from "react";
import { api } from "@/lib/api";
import { cacheOpportunities, getCachedOpportunities, getCacheMeta } from "@/lib/preferences";
import { FALLBACK_OPPORTUNITIES } from "@/lib/sample-data";
import type { Opportunity } from "@/lib/types";
import { Alert, AlertPenerangan, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardPenerangan,
  CardTitle,
} from "@/components/ui/card";
import {
  Empty,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  EmptyPenerangan,
} from "@/components/ui/empty";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const FILTERS = [
  { key: "ALL", label: "Semua peluang" },
  { key: "KIOSK", label: "Kiosk" },
  { key: "TOD_LEASING", label: "TOD" },
  { key: "FACILITY_MANAGEMENT", label: "Facility" },
  { key: "TENDER", label: "Tender" },
] as const;

type Filter = (typeof FILTERS)[number]["key"];

function isFilter(value: string): value is Filter {
  return FILTERS.some((filter) => filter.key === value);
}

export default function BizPage() {
  const [items, setItems] = useState<Opportunity[]>(FALLBACK_OPPORTUNITIES);
  const [filter, setFilter] = useState<Filter>("ALL");
  const [source, setSource] = useState("built-in");
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);

  useEffect(() => {
    void (async () => {
      const meta = await getCacheMeta();
      if (meta.opportunitiesUpdatedAt) setUpdatedAt(meta.opportunitiesUpdatedAt);
      const cached = await getCachedOpportunities();
      if (cached?.length) {
        setItems(cached);
        setSource("offline cache");
      }
      try {
        const remote = await api.getOpportunities("ALL");
        if (Array.isArray(remote) && remote.length > 0) {
          setItems(remote);
          setSource("live API");
          await cacheOpportunities(remote);
          const nextMeta = await getCacheMeta();
          setUpdatedAt(nextMeta.opportunitiesUpdatedAt ?? new Date().toISOString());
        }
      } catch {
        // keep cache/fallback
      }
    })();
  }, []);

  const visible = useMemo(() => {
    return items.filter((o) => (filter === "ALL" ? true : o.type === filter));
  }, [items, filter]);

  return (
    <main className="shell">
    <section aria-labelledby="biz-title">
      <div className="hero">
        <p className="eyebrow inline-flex items-center gap-2"><Icon name="briefcase" size={14} aria-hidden="true" />SekkitoBiz</p>
        <h1 id="biz-title">Peluang perniagaan Pantai Timur</h1>
        <p className="lead">
          List komuniti untuk kiosk stesen, facility management, and ruang TOD. Confirm butiran
          dengan sumber rasmi sebelum memohon. / Community listings for station kiosks, facility
          management, and TOD leasing. Verify with official sources before applying.
        </p>
        <p className="muted mt-2 inline-flex flex-wrap items-center gap-x-3 gap-y-1">
          <Badge variant="outline" className="h-auto gap-1.5 py-1"><Icon name="database" size={13} aria-hidden="true" />Sumber data: {source}</Badge>
          {updatedAt ? <span className="inline-flex items-center gap-1.5"><Icon name="clock" size={13} aria-hidden="true" />Dikemas kini {new Date(updatedAt).toLocaleString("ms-MY")}</span> : null}
        </p>
      </div>

      <Tabs
        value={filter}
        onValueChange={(value) => {
          if (isFilter(value)) setFilter(value);
        }}
      >
        <TabsList
          aria-label="Tapis peluang mengikut jenis"
          className="my-4 h-auto w-full flex-wrap justify-start gap-2 rounded-none bg-transparent p-0"
        >
          {FILTERS.map((f) => (
            <TabsTrigger
              key={f.key}
              value={f.key}
              className="h-10 flex-none rounded-full border border-border px-4 text-foreground/75 data-active:border-primary/50 data-active:bg-primary/15 data-active:text-primary"
            >
              {f.label}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value={filter} className="space-y-5">
          <p className="text-sm text-muted-foreground" aria-live="polite">{visible.length} peluang dipaparkan</p>
          {visible.length > 0 ? (
            <div className="grid-2">
              {visible.map((o) => (
                <Link
                  key={o.id}
                  href={`/biz/detail/?id=${encodeURIComponent(o.id)}`}
                  className="group block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <Card className="h-full transition-colors group-hover:border-primary/35">
                    <CardHeader>
                      <div className="flex items-start justify-between gap-3">
                        <Badge variant="outline" className="h-auto gap-1 py-1"><Icon name="tag" size={12} aria-hidden="true" />{formatType(o.type)}</Badge>
                        <Badge variant={o.status === "CLOSING_SOON" ? "destructive" : o.status === "CLOSED" ? "secondary" : "default"}>
                          {o.status.replace(/_/g, " ")}
                        </Badge>
                      </div>
                      <CardTitle className="mt-2 text-lg">{o.title}</CardTitle>
                      <CardPenerangan className="inline-flex items-center gap-1.5"><Icon name="building-2" size={13} aria-hidden="true" />{o.provider}{o.stationName ? ` · ${o.stationName}` : ""}</CardPenerangan>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm leading-relaxed text-muted-foreground">{o.description}</p>
                      <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-xs text-muted-foreground">
                        {o.deadline && <span className="inline-flex items-center gap-1.5"><Icon name="calendar-days" size={13} aria-hidden="true" />Tutup: {new Date(o.deadline).toLocaleDateString("ms-MY")}</span>}
                        {o.valueMyr != null && <span className="inline-flex items-center gap-1.5"><Icon name="tag" size={13} aria-hidden="true" />Nilai: RM {o.valueMyr.toLocaleString("en-MY")}</span>}
                      </div>
                      <p className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-primary">
                        Lihat butiran <Icon name="arrow-up-right" size={14} aria-hidden="true" />
                      </p>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          ) : (
            <Empty className="border border-dashed border-border">
              <EmptyHeader>
                <EmptyMedia variant="icon"><Icon name="briefcase" aria-hidden="true" /></EmptyMedia>
                <EmptyTitle>Tiada peluang dalam kategori ini</EmptyTitle>
                <EmptyPenerangan>Pilih kategori lain untuk melihat lebih banyak peluang.</EmptyPenerangan>
              </EmptyHeader>
            </Empty>
          )}
        </TabsContent>
      </Tabs>

      <Alert className="mt-6 border-amber-400/20 bg-amber-400/5">
        <Icon name="triangle-alert" aria-hidden="true" />
        <AlertTitle>Nak senaraikan peluang?</AlertTitle>
        <AlertPenerangan>Hantar maklumat sumber rasmi kepada pasukan SEKKITO. Sahkan butiran dengan sumber rasmi sebelum memohon.</AlertPenerangan>
      </Alert>
    </section>
    </main>
  );
}

function formatType(type: Opportunity["type"]): string {
  return type.replace(/_/g, " ");
}
