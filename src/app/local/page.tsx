"use client";
import { Icon } from "@/components/icons/Icon";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

import { fetchCached, api } from "@/lib/api";
import type { Cart, Feed, ListingDTO } from "@/lib/types";
import { ListingSkeleton } from "@/components/ListingSkeleton";
import { ProductCard } from "@/components/sekkito/product/ProductCard";
import { CatalogProductCard } from "@/components/sekkito/product/CatalogProductCard";
import { getCatalogCategories, getCatalogProducts, getCatalogTypes, type CatalogProduct } from "@/lib/directory-products";
import type { DirectoryCategory } from "@/lib/ecrl-directory";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  Empty,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  EmptyPenerangan,
} from "@/components/ui/empty";
import { Input } from "@/components/ui/input";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

type Tab = "all" | DirectoryCategory | "merchant";

const TABS: { key: Tab; label: string }[] = [
  { key: "all", label: "All" },
  { key: "food", label: "Makanan" },
  { key: "stay", label: "Inap" },
  { key: "travel", label: "Pelancongan" },
  { key: "glamping", label: "Glamping" },
  { key: "merchant", label: "Produk Peniaga" },
];

function isTab(value: string): value is Tab {
  return TABS.some((tab) => tab.key === value);
}

function LocalPageInner() {
  const sp = useSearchParams();
  const focus = sp.get("product");
  const [feed, setFeed] = useState<Feed | null>(null);
  const [cart, setCart] = useState<Cart>({ items: [] });
  const [q, setQ] = useState("");
  const [tab, setTab] = useState<Tab>("all");
  const [type, setType] = useState("all");
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    const c = sp.get("category");
    if (c === "food" || c === "stay" || c === "travel" || c === "glamping" || c === "merchant" || c === "all") {
      setTab(c);
    }
    const tq = sp.get("q");
    if (tq) setQ(tq);
  }, [sp]);

  async function load() {
    setLoading(true);
    const { data } = await fetchCached<Feed>("/api/listings?kind=PRODUCT&limit=60");
    setFeed(data);
    try { setCart(await api.getCart()); } catch { /* no API */ }
    setLoading(false);
  }
  useEffect(() => { void load(); }, []);

  const merchantProducts: ListingDTO[] = useMemo(() => {
    const items = (feed?.items ?? []).filter((i) => i.kind === "PRODUCT");
    const f = q.trim().toLowerCase();
    if (!f) return items;
    return items.filter((p) => p.title.toLowerCase().includes(f) || p.subtitle.toLowerCase().includes(f));
  }, [feed, q]);

  const categoryCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const c of getCatalogCategories()) map.set(c.key, c.count);
    map.set("merchant", merchantProducts.length);
    return map;
  }, [merchantProducts.length]);

  const types = useMemo(() => {
    if (tab === "merchant") return [];
    return getCatalogTypes(tab === "all" ? "all" : tab).filter((t) => t.key !== "").slice(0, 12);
  }, [tab]);

  useEffect(() => {
    setType("all");
  }, [tab]);

  const catalogProducts: CatalogProduct[] = useMemo(() => {
    if (tab === "merchant") return [];
    return getCatalogProducts({
      q,
      category: tab === "all" ? "all" : tab,
      type: type === "all" ? undefined : type,
      limit: 48,
    });
  }, [q, tab, type]);

  const cartCount = cart.items.reduce((s, i) => s + i.qty, 0);
  const showPeniaga = tab === "all" || tab === "merchant";
  const showCatalog = tab !== "merchant";

  return (
    <main className="mx-auto max-w-6xl space-y-6 px-4 pb-24 pt-[calc(var(--header-offset)+1rem)]">
      <header className="flex items-start justify-between gap-3">
        <div>
          <p className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-muted-foreground">
            <Icon name="store" size={14} aria-hidden="true" />
            Sekkito · E-dagang
          </p>
          <h1 className="mt-1 text-2xl font-bold">Pasar Lokal</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Produk & tempat dari peniaga Pantai Timur and direktori ECRL — dikategori untuk carian mudah.
          </p>
        </div>
        <Link href="/local/cart/" className={cn(buttonVariants({ variant: "outline", size: "lg" }), "relative h-10 rounded-full px-4")}>
          <Icon name="shopping-cart" size={16} aria-hidden="true" />
          Troli
          {cartCount > 0 && <Badge className="ml-1 h-5 min-w-5 px-1">{cartCount}</Badge>}
        </Link>
      </header>

      <div className="flex gap-2">
        <label className="relative block w-full">
          <Icon name="search" size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input aria-label="Cari produk, makanan atau tempat" className="h-11 pl-10" placeholder="Cari produk, makanan, inap, tempat..." value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
        <Link href="/orders/" className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-11 whitespace-nowrap px-4")}>
          <Icon name="receipt" size={16} aria-hidden="true" />
          Pesanan
        </Link>
      </div>

      <Tabs
        value={tab}
        onValueChange={(value) => {
          if (isTab(value)) setTab(value);
        }}
        className="w-full flex-col gap-5"
      >
        <TabsList
          aria-label="Kategori produk"
          className="h-auto w-full flex-wrap justify-start gap-2 rounded-none bg-transparent p-0"
        >
          {TABS.map((t) => {
            const count = t.key === "all" ? undefined : categoryCounts.get(t.key);
            return (
              <TabsTrigger
                key={t.key}
                value={t.key}
                className="h-10 flex-none rounded-full border border-border px-4 text-foreground/75 data-active:border-primary/50 data-active:bg-primary/15 data-active:text-primary"
              >
                {t.label}
                {typeof count === "number" && (
                  <span className="ml-1 text-xs opacity-70">{count}</span>
                )}
              </TabsTrigger>
            );
          })}
        </TabsList>

        <TabsContent value={tab} className="space-y-6">
          {types.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 pr-1 text-xs text-muted-foreground"><Icon name="tag" size={12} aria-hidden="true" />Jenis:</span>
              <button type="button" onClick={() => setType("all")} aria-pressed={type === "all"} className={cn(buttonVariants({ variant: type === "all" ? "secondary" : "ghost", size: "sm" }), "rounded-full")}>Semua</button>
              {types.map((t) => (
                <button key={t.key} type="button" onClick={() => setType(t.key)} aria-pressed={type === t.key} className={cn(buttonVariants({ variant: type === t.key ? "secondary" : "ghost", size: "sm" }), "rounded-full")}>
                  {t.label} <span className="opacity-60">{t.count}</span>
                </button>
              ))}
            </div>
          )}

          {msg && <Alert role="status" aria-live="polite" className="border-primary/25 bg-primary/5">{msg}</Alert>}

          {showPeniaga && (loading || merchantProducts.length > 0) && (
            <section className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-lg font-semibold">Produk peniaga</h2>
                <span className="text-xs text-muted-foreground">Boleh tambah ke troli</span>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
                {loading && Array.from({ length: 4 }).map((_, i) => <ListingSkeleton key={i} />)}
                {!loading && merchantProducts.map((p) => (
                  <div key={p.id} className={focus === p.id ? "rounded-2xl ring-2 ring-primary" : ""}>
                    <ProductCard
                      product={{
                        id: p.id,
                        slug: p.slug ?? p.id,
                        name: p.title,
                        imageUrl: p.imageUrl ?? null,
                        imageAlt: p.title,
                        compareHarga: p.compareHargaMyr != null ? Math.round(p.compareHargaMyr * 100) : null,
                        trackStok: p.trackStok ?? false,
                        variants: [{ id: p.id, name: "Standard", price: Math.round((p.priceMyr ?? 0) * 100), stock: p.stock ?? 0 }],
                      }}
                      onAdded={(result) => {
                        setMsg(result === "queued" ? "Disimpan dalam queue (offline)." : "Ditambah ke troli.");
                        void api.getCart().then(setCart).catch(() => {});
                      }}
                    />
                  </div>
                ))}
              </div>
            </section>
          )}

          {showCatalog && (
            <section className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-lg font-semibold">{tab === "all" ? "Katalog ECRL" : TABS.find((t) => t.key === tab)?.label}</h2>
                <span className="text-xs text-muted-foreground">{catalogProducts.length} item · sumber direktori ECRL</span>
              </div>
              {catalogProducts.length > 0 ? (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
                  {catalogProducts.map((p) => (
                    <CatalogProductCard key={p.id} product={p} />
                  ))}
                </div>
              ) : (
                <Empty className="border border-dashed border-border">
                  <EmptyHeader>
                    <EmptyMedia variant="icon"><Icon name="package" aria-hidden="true" /></EmptyMedia>
                    <EmptyTitle>Tiada item ditemui</EmptyTitle>
                    <EmptyPenerangan>Cuba kategori atau carian yang berbeza.</EmptyPenerangan>
                  </EmptyHeader>
                </Empty>
              )}
            </section>
          )}

          {tab === "merchant" && !loading && merchantProducts.length === 0 && (
            <Empty className="border border-dashed border-border">
              <EmptyHeader>
                <EmptyMedia variant="icon"><Icon name="package" aria-hidden="true" /></EmptyMedia>
                <EmptyTitle>Tiada produk peniaga</EmptyTitle>
                <EmptyPenerangan>Produk peniaga akan dipaparkan di sini apabila tersedia.</EmptyPenerangan>
              </EmptyHeader>
            </Empty>
          )}
        </TabsContent>
      </Tabs>
    </main>
  );
}

export default function LocalPage() {
  return (
    <Suspense fallback={<main className="mx-auto max-w-6xl p-4"><p className="text-sm text-muted-foreground">Memuatkan…</p></main>}>
      <LocalPageInner />
    </Suspense>
  );
}
