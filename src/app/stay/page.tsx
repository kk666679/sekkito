"use client";
import { Icon } from "@/components/icons/Icon";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

import { fetchCached } from "@/lib/api";
import type { BookingListing } from "@/lib/types";
import { ListingSkeleton } from "@/components/ListingSkeleton";
import { CatalogProductCard } from "@/components/sekkito/product/CatalogProductCard";
import { StayBookingDialog } from "@/components/sekkito/stay/StayBookingDialog";
import { getCatalogProducts, type CatalogProduct } from "@/lib/directory-products";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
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

export default function StayPage() {
  const [items, setItems] = useState<BookingListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [selectedStay, setSelectedStay] = useState<CatalogProduct | null>(null);

  useEffect(() => {
    (async () => {
      setLoading(true);
      const { data } = await fetchCached<BookingListing[]>("/api/stays");
      setItems(data ?? []);
      setLoading(false);
    })();
  }, []);

  const filtered = useMemo(() => {
    const f = q.trim().toLowerCase();
    if (!f) return items;
    return items.filter((i) => [i.name, i.city ?? "", i.state, i.description ?? ""].some((v) => v.toLowerCase().includes(f)));
  }, [items, q]);

  const directoryStays = useMemo(
    () => getCatalogProducts({ q, category: "stay" }),
    [q],
  );

  return (
    <main className="mx-auto max-w-5xl space-y-5 px-4 pb-24 pt-[calc(var(--header-offset)+1rem)]">
      <header>
        <p className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-muted-foreground">
          <Icon name="bed" size={14} aria-hidden="true" />
          Sekkito · E-booking
        </p>
        <h1 className="mt-1 text-2xl font-bold">Tempah penginapan</h1>
        <p className="mt-1 text-sm text-muted-foreground">Cari penginapan yang boleh ditempah terus atau semak pilihan daripada direktori ECRL.</p>
      </header>

      <label className="relative block">
        <Icon name="search" size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
        <Input aria-label="Cari penginapan mengikut bandar atau nama" className="h-11 pl-10" placeholder="Cari bandar atau nama inap…" value={q} onChange={(e) => setQ(e.target.value)} />
      </label>

      <section className="space-y-3">
        <div>
          <h2 className="text-lg font-semibold">Penginapan boleh ditempah</h2>
          <p className="text-sm text-muted-foreground">Tempahan terus dengan harga, tarikh dan kapasiti yang tersedia.</p>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {loading && Array.from({ length: 4 }).map((_, i) => <ListingSkeleton key={i} />)}
          {!loading && filtered.map((s) => (
            <Link key={s.id} href={`/stay/detail/?id=${s.id}`} className="group block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <Card className="h-full transition-colors group-hover:border-primary/35">
                <CardContent className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <CardPenerangan className="inline-flex items-center gap-1.5 text-xs">
                        <Icon name="map-pin" size={12} aria-hidden="true" />
                        {s.city}, {s.state}{s.nearStation ? ` · dekat ${s.nearStation}` : ""}
                      </CardPenerangan>
                      <CardTitle className="mt-1 text-base">{s.name}</CardTitle>
                      <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{s.description}</p>
                    </div>
                    <div className="shrink-0 text-right">
                      {s.verified && <Badge variant="secondary" className="gap-1"><Icon name="badge-check" size={12} aria-hidden="true" />Disahkan</Badge>}
                      {s.instantBook && <p className="mt-2 inline-flex items-center gap-1 text-[11px] text-muted-foreground"><Icon name="calendar-clock" size={11} aria-hidden="true" />Tempahan segera</p>}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 border-t border-border pt-3 text-sm">
                    <span className="font-semibold">RM{(s.baseHargaPerNight / 100).toFixed(0)} <span className="font-normal text-muted-foreground">/ malam</span></span>
                    <span className="inline-flex items-center gap-1 text-muted-foreground"><Icon name="users" size={14} aria-hidden="true" />Maks {s.maxTetamus} tetamu</span>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
          {!loading && filtered.length === 0 && (
            <Empty className="col-span-full border border-dashed border-border">
              <EmptyHeader>
                <EmptyMedia variant="icon"><Icon name="bed" aria-hidden="true" /></EmptyMedia>
                <EmptyTitle>Tiada penginapan boleh ditempah terus</EmptyTitle>
                <EmptyPenerangan>Semak pilihan dalam direktori ECRL di bawah atau cuba carian yang lain.</EmptyPenerangan>
              </EmptyHeader>
            </Empty>
          )}
        </div>
      </section>

      <section className="space-y-3 pt-2">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold">Inap daripada Pasar Lokal</h2>
            <p className="text-sm text-muted-foreground">Senarai Inap yang sama dari direktori ECRL. Sahkan ketersediaan dan tempahan dengan penyedia.</p>
          </div>
          <Badge variant="outline" className="self-start sm:self-auto">{directoryStays.length} tempat</Badge>
        </div>
        {directoryStays.length > 0 ? (
          <div className="grid gap-3 md:grid-cols-2">
            {directoryStays.map((p) => (
              <CatalogProductCard
                key={p.id}
                product={p}
                onBook={setSelectedStay}
              />
            ))}
          </div>
        ) : (
          <Empty className="border border-dashed border-border">
            <EmptyHeader>
              <EmptyMedia variant="icon"><Icon name="bed" aria-hidden="true" /></EmptyMedia>
              <EmptyTitle>Tiada inap dalam direktori ditemui</EmptyTitle>
              <EmptyPenerangan>Cuba carian nama, bandar atau jenis penginapan yang lain.</EmptyPenerangan>
            </EmptyHeader>
          </Empty>
        )}
      </section>
      <StayBookingDialog
        product={selectedStay}
        onClose={() => setSelectedStay(null)}
      />
    </main>
  );
}
