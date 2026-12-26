"use client";

import { Icon } from "@/components/icons/Icon";
import { useMemo, useState } from "react";
import { useResource } from "@/hooks/useResource";
import { fetchCached, readCache, writeCache } from "@/lib/api";
import { ListingCard } from "@/components/ListingCard";
import { ListingSkeleton } from "@/components/ListingSkeleton";
import { ExploreMap } from "@/components/map/ExploreMap";
import type { Feed, ListingDTO } from "@/lib/types";
import { FALLBACK_FEED } from "@/lib/sample-data";
import { getDirectoryListings, getDirectoryGeoJSON } from "@/lib/directory-feed";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  EmptyPenerangan,
} from "@/components/ui/empty";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const KINDS = ["ALL", "OPPORTUNITY", "STAY", "RIDE", "PRODUCT", "FOOD", "TRAVEL"] as const;
type Kind = (typeof KINDS)[number];

function isKind(value: string): value is Kind {
  return KINDS.some((kind) => kind === value);
}

function deduplicateFeed(feed: Feed): Feed {
  const items = Array.from(new Map(feed.items.map((item) => [item.id, item])).values());
  const geojson = feed.geojson
    ? {
        ...feed.geojson,
        features: Array.from(new Map(feed.geojson.features.map((feature) => [feature.properties.id, feature])).values()),
      }
    : undefined;

  return { ...feed, items, ...(geojson ? { geojson } : {}) };
}

export default function ExplorePage() {
  const [kind, setKind] = useState<Kind>("ALL");
  const isDirectoryKind = kind === "FOOD" || kind === "TRAVEL";
  const path = isDirectoryKind ? `directory:${kind}` : `/api/listings?kind=${kind}&limit=40`;

  const opts = useMemo(
    () => ({
      load: async () => {
        if (isDirectoryKind) {
          const cat = kind === "FOOD" ? "food" : "travel";
          const items = getDirectoryListings({ category: cat, limit: 60 });
          return deduplicateFeed({
            items,
            total: items.length,
            kind,
            geojson: getDirectoryGeoJSON({ category: cat, limit: 60 }),
          });
        }
        const { data } = await fetchCached<Feed>(path);
        const base = data ?? FALLBACK_FEED;
        if (kind === "ALL" || kind === "STAY") {
          const dirCat = kind === "STAY" ? "stay_all" : "all";
          const dir = getDirectoryListings({ category: dirCat, limit: kind === "STAY" ? 80 : 30 });
          const dirGeo = getDirectoryGeoJSON({ category: dirCat, limit: kind === "STAY" ? 80 : 30 });
          const merged = Array.from(new Map([...base.items, ...dir].map((item) => [item.id, item])).values());
          const baseGeo = base.geojson ?? { type: "FeatureCollection" as const, features: [] };
          const features = [...baseGeo.features, ...dirGeo.features];
          return deduplicateFeed({
            ...base,
            items: merged,
            total: merged.length,
            geojson: { type: "FeatureCollection" as const, features },
          });
        }
        return deduplicateFeed(base);
      },
      cacheRead: async () => {
        if (isDirectoryKind) return null;
        const cached = await readCache<Feed>(path);
        return cached ? deduplicateFeed(cached) : null;
      },
      cacheWrite: (v: Feed) => (isDirectoryKind ? Promise.resolve() : writeCache(path, v)),
      fallback: isDirectoryKind
        ? { items: [], total: 0, kind, geojson: { type: "FeatureCollection" as const, features: [] } }
        : FALLBACK_FEED,
    }),
    [path, kind, isDirectoryKind],
  );

  const { data, loading, fromCache, refetch } = useResource<Feed>(path, opts);

  return (
    <main className="mx-auto max-w-5xl space-y-5 px-4 pb-24 pt-[calc(var(--header-offset)+1rem)]">
      <header>
        <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Sekkito</p>
        <h1 className="mt-1 text-2xl font-bold">Teroka · Pantai Timur</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Peta dan senarai untuk perjalanan, inap, produk dan peluang.
        </p>
      </header>

      <ExploreMap feed={data} />

      <Tabs
        value={kind}
        onValueChange={(value) => {
          if (isKind(value)) setKind(value);
        }}
      >
        <div className="flex items-start gap-2">
          <TabsList
            aria-label="Tapis kandungan peta"
            className="h-auto min-w-0 flex-1 flex-nowrap justify-start gap-2 overflow-x-auto rounded-none bg-transparent p-0 pb-1"
          >
            {KINDS.map((k) => (
              <TabsTrigger
                key={k}
                value={k}
                className="h-10 flex-none rounded-full border border-border px-3 text-sm text-foreground/75 data-active:border-primary/50 data-active:bg-primary/15 data-active:text-primary"
              >
                {k === "ALL" ? "Semua" :
                  k === "OPPORTUNITY" ? "Peluang" :
                  k === "STAY" ? "Inap" :
                  k === "RIDE" ? "Perjalanan" :
                  k === "PRODUCT" ? "Produk" :
                  k === "FOOD" ? "Makanan" : "Tempat"}
              </TabsTrigger>
            ))}
          </TabsList>
          <Button type="button" variant="outline" size="icon-lg" onClick={() => void refetch()} aria-label="Muat semula">
            <span aria-hidden="true">↻</span>
          </Button>
        </div>

      {fromCache && (
        <Alert className="mt-3 border-amber-400/20 bg-amber-400/5" role="status">
          <Icon name="database" aria-hidden="true" />
          <span className="text-sm">Paparan cache · Luar talian</span>
        </Alert>
      )}

        <TabsContent value={kind} className="mt-4">
          <section className="grid gap-3 md:grid-cols-2" aria-busy={loading}>
            {loading && data.items.length === 0
              ? Array.from({ length: 6 }).map((_, i) => <ListingSkeleton key={i} />)
              : data.items.map((item) => <ListingCard key={item.id} item={item} />)}
            {!loading && data.items.length === 0 && (
              <Empty className="col-span-full border border-dashed border-border">
                <EmptyHeader>
                  <EmptyMedia variant="icon"><Icon name="map-pin" aria-hidden="true" /></EmptyMedia>
                  <EmptyTitle>Tiada senarai ditemui</EmptyTitle>
                  <EmptyPenerangan>Pilih penapis lain atau muat semula sebentar lagi.</EmptyPenerangan>
                </EmptyHeader>
              </Empty>
            )}
          </section>
        </TabsContent>
      </Tabs>
    </main>
  );
}
