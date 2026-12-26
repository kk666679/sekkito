"use client";
import { Icon } from "@/components/icons/Icon";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";

import { ECRL_DIRECTORY, DIRECTORY_CATEGORIES, DIRECTORY_STATIONS, ECRL_DIRECTORY_META, type DirectoryCategory } from "@/lib/ecrl-directory";

const PAGE_SIZE = 24;

function DirectoryPageInner() {
  const sp = useSearchParams();
  const [q, setQ] = useState("");
  const [category, setCategory] = useState<"all" | DirectoryCategory>("all");
  const [station, setStation] = useState("all");
  const [hiddenOnly, setHiddenOnly] = useState(false);
  const [page, setPage] = useState(1);

  useEffect(() => {
    const cat = sp.get("category");
    const st = sp.get("station");
    const query = sp.get("q");
    const hidden = sp.get("hidden");
    if (cat === "food" || cat === "stay" || cat === "travel" || cat === "glamping" || cat === "all") setCategory(cat);
    if (st) setStation(st);
    if (query) setQ(query);
    if (hidden === "1" || hidden === "true") setHiddenOnly(true);
  }, [sp]);

  const stations = useMemo(() => {
    return [...DIRECTORY_STATIONS].sort((a, b) => a.name.localeCompare(b.name));
  }, []);

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return ECRL_DIRECTORY.filter((p) => {
      if (category !== "all" && p.category !== category) return false;
      if (station !== "all" && p.stationSlug !== station) return false;
      if (hiddenOnly && !p.hiddenGem) return false;
      if (needle) {
        const hay = `${p.name} ${p.description} ${p.stationName} ${p.state} ${p.type} ${p.snippet}`.toLowerCase();
        if (!hay.includes(needle)) return false;
      }
      return true;
    });
  }, [q, category, station, hiddenOnly]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const visible = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  function resetPage() {
    setPage(1);
  }

  return (
    <main className="mx-auto max-w-6xl space-y-4 p-4 pb-24">
      <header className="pt-2">
        <p className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-muted-foreground">
          <Icon name="map-pin" size={14} aria-hidden="true" />
          Sekkito · ECRL
        </p>
        <h1 className="mt-1 text-2xl font-bold">Direktori ECRL</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Makan, inap & tempat menarik berhampiran stesen ECRL. / Food, stays & places near ECRL stations.
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          {ECRL_DIRECTORY_META.count} tempat · sumber: ecrlmalaysia.com · dikemas kini {new Date(ECRL_DIRECTORY_META.scrapedAt).toLocaleDateString("ms-MY")}
        </p>
      </header>

      <div className="grid gap-3 rounded-2xl border border-border bg-background p-3 sm:grid-cols-2 lg:grid-cols-4">
        <label className="text-sm">
          <span className="mb-1 inline-flex items-center gap-1.5 text-xs text-muted-foreground"><Icon name="search" size={12} aria-hidden="true" />Search / Search</span>
          <input
            className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
            value={q}
            onChange={(e) => { setQ(e.target.value); resetPage(); }}
            placeholder="Name, kawasan, jenis..."
          />
        </label>
        <label className="text-sm">
          <span className="mb-1 inline-flex items-center gap-1.5 text-xs text-muted-foreground"><Icon name="sliders-horizontal" size={12} aria-hidden="true" />Kategori</span>
          <select
            className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
            value={category}
            onChange={(e) => { setCategory(e.target.value as "all" | DirectoryCategory); resetPage(); }}
          >
            {DIRECTORY_CATEGORIES.map((c) => (
              <option key={c.key} value={c.key}>{c.label}</option>
            ))}
          </select>
        </label>
        <label className="text-sm">
          <span className="mb-1 inline-flex items-center gap-1.5 text-xs text-muted-foreground"><Icon name="map-pin" size={12} aria-hidden="true" />Stesen</span>
          <select
            className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
            value={station}
            onChange={(e) => { setStation(e.target.value); resetPage(); }}
          >
            <option value="all">All stesen</option>
            {stations.map((s) => (
              <option key={s.slug} value={s.slug}>{s.name}</option>
            ))}
          </select>
        </label>
        <label className="flex items-end gap-2 pb-2 text-sm">
          <input
            type="checkbox"
            checked={hiddenOnly}
            onChange={(e) => { setHiddenOnly(e.target.checked); resetPage(); }}
          />
          <span className="inline-flex items-center gap-1.5"><Icon name="gem" size={14} className="text-amber-600" aria-hidden="true" />Hidden gems sahaja</span>
        </label>
      </div>

      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <span>{filtered.length} tempat</span>
        <span>Halaman {safePage}/{totalPages}</span>
      </div>

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((p) => (
          <a
            key={p.sourceUrl}
            href={p.sourceUrl}
            target="_blank"
            rel="noreferrer"
            className="overflow-hidden rounded-2xl border border-border bg-background transition hover:border-foreground/20"
          >
            {p.imageUrl ? (
              <img src={p.imageUrl} alt={p.name} loading="lazy" className="h-40 w-full object-cover bg-muted" />
            ) : (
              <div className="h-40 w-full bg-muted" />
            )}
            <div className="space-y-2 p-4">
              <div className="flex items-center gap-2 text-[11px] uppercase tracking-wide text-muted-foreground">
                <span className="rounded-full bg-muted px-2 py-0.5">{p.category}</span>
                <span className="inline-flex items-center gap-1 truncate"><Icon name="map-pin" size={10} aria-hidden="true" />{p.stationName}</span>
                {p.hiddenGem && <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-amber-800"><Icon name="gem" size={10} aria-hidden="true" />Gem</span>}
              </div>
              <h2 className="font-semibold leading-snug">{p.name}</h2>
              <p className="line-clamp-2 text-sm text-muted-foreground">{p.description}</p>
              {p.snippet && <p className="text-xs text-muted-foreground">{p.snippet}</p>}
              <p className="inline-flex items-center gap-1 text-xs text-muted-foreground"><Icon name="external-link" size={11} aria-hidden="true" />Open sumber</p>
            </div>
          </a>
        ))}
        {visible.length === 0 && (
          <p className="col-span-full py-10 text-center text-sm text-muted-foreground">Tiada hasil.</p>
        )}
      </section>

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <button
            type="button"
            className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-sm disabled:opacity-40"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={safePage <= 1}
          >
            <Icon name="chevron-left" size={15} aria-hidden="true" />
            Sebelum
          </button>
          <button
            type="button"
            className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-sm disabled:opacity-40"
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={safePage >= totalPages}
          >
            Next
            <Icon name="chevron-right" size={15} aria-hidden="true" />
          </button>
        </div>
      )}
    </main>
  );
}

export default function DirectoryPage() {
  return (
    <Suspense fallback={<main className="mx-auto max-w-6xl p-4"><p className="text-sm text-muted-foreground">Memuatkan direktori…</p></main>}>
      <DirectoryPageInner />
    </Suspense>
  );
}
