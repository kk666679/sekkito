"use client";
import { Icon } from "@/components/icons/Icon";
import Link from "next/link";

import { useEffect, useMemo, useState } from "react";
import { api } from "@/lib/api";
import { cacheStations, getCachedStations, getCacheMeta } from "@/lib/preferences";
import { FALLBACK_STATIONS } from "@/lib/sample-data";
import type { Station } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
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
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export default function EcrlPage() {
  const [stations, setStations] = useState<Station[]>(FALLBACK_STATIONS);
  const [source, setSource] = useState("built-in");
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);
  const [q, setQ] = useState("");

  useEffect(() => {
    void (async () => {
      const meta = await getCacheMeta();
      if (meta.stationsUpdatedAt) setUpdatedAt(meta.stationsUpdatedAt);
      const cached = await getCachedStations();
      if (cached?.length) {
        setStations(cached);
        setSource("offline cache");
      }
      try {
        const remote = await api.getStations();
        if (Array.isArray(remote) && remote.length > 0) {
          setStations(remote);
          setSource("live API");
          await cacheStations(remote);
          const nextMeta = await getCacheMeta();
          setUpdatedAt(nextMeta.stationsUpdatedAt ?? new Date().toISOString());
        }
      } catch {
        // Keep cached/fallback data when offline or API unavailable.
      }
    })();
  }, []);

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return stations;
    return stations.filter((s) =>
      [s.name, s.code, s.state].some((v) => v.toLowerCase().includes(needle)),
    );
  }, [q, stations]);

  return (
    <div className="shell">
    <section>
      <div className="hero">
        <p className="eyebrow inline-flex items-center gap-2"><Icon name="tram-front" size={14} aria-hidden="true" />SekkitoECRL</p>
        <h1>Stesen & zon pickup</h1>
        <p className="lead">
          Info stesen ECRL untuk perjalanan harian. Data disimpan untuk akses luar talian. /
          ECRL station info for daily travel. Data is cached for offline access.
        </p>
        <p className="muted mt-2 inline-flex flex-wrap items-center gap-x-3 gap-y-1">
          <Badge variant="outline" className="h-auto gap-1.5 py-1"><Icon name="database" size={13} aria-hidden="true" />Sumber data: {source}</Badge>
          {updatedAt ? <span className="inline-flex items-center gap-1.5"><Icon name="clock" size={13} aria-hidden="true" />Dikemas kini {new Date(updatedAt).toLocaleString("ms-MY")}</span> : null}
        </p>
        <p className="mt-3">
          <Link className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-11") } href="/directory/">
            <Icon name="map-pin" size={16} aria-hidden="true" />
            Open Direktori ECRL · Open ECRL Directory
          </Link>
        </p>
      </div>

      <Card className="mt-4">
        <CardContent className="space-y-2">
        <label className="label">
          <span className="inline-flex items-center gap-2"><Icon name="search" size={14} aria-hidden="true" />Search stesen / Search station</span>
          <Input
            aria-label="Cari stesen ECRL"
            className="h-11"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="KotaSAS, Kuantan, Tunjong..."
          />
        </label>
        <CardPenerangan>{filtered.length} stesen ditemui</CardPenerangan>
        </CardContent>
      </Card>

      <div className="grid-2 mt-4">
        {filtered.map((station) => (
          <Link key={station.code} href={`/ecrl/detail/?code=${encodeURIComponent(station.code)}`} className="group block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <Card className="h-full transition-colors group-hover:border-primary/35">
              <CardHeader>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <CardTitle className="inline-flex items-center gap-2 text-lg"><Icon name="tram-front" size={18} className="text-primary" aria-hidden="true" />{station.name}</CardTitle>
                    <CardPenerangan className="mt-1 inline-flex items-center gap-1.5"><Icon name="map-pin" size={13} aria-hidden="true" />{station.state}</CardPenerangan>
                  </div>
                  {station.isExpress && <Badge variant="secondary">Ekspres</Badge>}
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-sm text-muted-foreground">
                  {station.lat.toFixed(4)}, {station.lng.toFixed(4)}
                </p>
                <p className="inline-flex items-center gap-1.5 text-sm font-medium text-primary">
                  Lihat butiran <Icon name="arrow-up-right" size={14} aria-hidden="true" />
                </p>
              </CardContent>
            </Card>
          </Link>
        ))}
        {filtered.length === 0 && (
          <Empty className="col-span-full border border-dashed border-border">
            <EmptyHeader>
              <EmptyMedia variant="icon"><Icon name="map-pin" aria-hidden="true" /></EmptyMedia>
              <EmptyTitle>Tiada stesen ditemui</EmptyTitle>
              <EmptyPenerangan>Cuba nama stesen, kod atau negeri yang lain.</EmptyPenerangan>
            </EmptyHeader>
          </Empty>
        )}
      </div>
    </section>
    </div>
  );
}
