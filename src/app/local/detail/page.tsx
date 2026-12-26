"use client";
import { Icon } from "@/components/icons/Icon";

import { Suspense, useMemo } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

import { CATALOG_PRODUCTS } from "@/lib/directory-products";

function DetailInner() {
  const sp = useSearchParams();
  const slug = sp.get("slug") ?? "";
  const product = useMemo(() => CATALOG_PRODUCTS.find((p) => p.slug === slug) ?? null, [slug]);

  if (!slug) {
    return <main className="mx-auto max-w-3xl p-4"><p className="text-sm text-muted-foreground">Produk tidak ditemui.</p></main>;
  }
  if (!product) {
    return (
      <main className="mx-auto max-w-3xl space-y-4 p-4">
        <p className="text-sm text-muted-foreground">Produk tidak ditemui.</p>
        <Link href="/local/" className="inline-flex items-center gap-2 text-sm underline"><Icon name="arrow-left" size={14} />Back ke Pasar Lokal</Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-4xl space-y-4 p-4 pb-24">
      <Link href="/local/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
        <Icon name="arrow-left" size={14} aria-hidden="true" />
        Back ke Pasar Lokal
      </Link>

      <div className="grid gap-6 overflow-hidden rounded-2xl border border-border bg-background md:grid-cols-2">
        <div className="relative min-h-[280px] bg-muted">
          {product.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={product.imageUrl} alt={product.name} className="absolute inset-0 h-full w-full object-cover" />
          ) : (
            <div className="absolute inset-0 bg-muted" />
          )}
        </div>
        <div className="space-y-4 p-5">
          <div className="flex flex-wrap gap-2">
            <span className="rounded-full bg-muted px-3 py-1 text-xs font-semibold uppercase tracking-wide">{product.categoryLabel}</span>
            <span className="rounded-full bg-muted px-3 py-1 text-xs font-medium">{product.typeLabel}</span>
            {product.hiddenGem && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
                <Icon name="sparkles" size={12} aria-hidden="true" />Hidden gem
              </span>
            )}
          </div>

          <div>
            <h1 className="text-2xl font-bold">{product.name}</h1>
            <p className="mt-2 text-2xl font-semibold">{product.priceLabel ?? "Lihat maklumat"}</p>
          </div>

          <p className="text-sm text-muted-foreground">{product.description}</p>

          <dl className="grid gap-3 text-sm">
            <div className="flex items-start gap-2">
              <Icon name="map-pin" size={16} className="mt-0.5 shrink-0 text-muted-foreground" aria-hidden="true" />
              <div>
                <dt className="font-medium">Lokasi</dt>
                <dd className="text-muted-foreground">{product.stationName} · {product.state}</dd>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <Icon name="tag" size={16} className="mt-0.5 shrink-0 text-muted-foreground" aria-hidden="true" />
              <div>
                <dt className="font-medium">Kategori</dt>
                <dd className="text-muted-foreground">{product.categoryLabel} / {product.typeLabel}</dd>
              </div>
            </div>
            {product.snippet && (
              <div>
                <dt className="font-medium">Maklumat</dt>
                <dd className="text-muted-foreground">{product.snippet}</dd>
              </div>
            )}
          </dl>

          <div className="flex flex-wrap gap-3 pt-2">
            <a
              href={product.sourceUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-medium text-primary-foreground"
            >
              Open sumber / Open source
              <Icon name="external-link" size={15} aria-hidden="true" />
            </a>
            <Link
              href={`/directory/?station=${encodeURIComponent(product.stationSlug)}&category=${encodeURIComponent(product.category)}`}
              className="inline-flex items-center gap-2 rounded-full border border-border px-5 py-3 text-sm font-medium"
            >
              Lihat sekitar stesen
            </Link>
          </div>

          <p className="text-xs text-muted-foreground">Sumber data: ecrlmalaysia.com directory. Confirm maklumat dengan penyedia.</p>
        </div>
      </div>
    </main>
  );
}

export default function LocalDetailPage() {
  return (
    <Suspense fallback={<main className="mx-auto max-w-4xl p-4"><p className="text-sm text-muted-foreground">Memuatkan…</p></main>}>
      <DetailInner />
    </Suspense>
  );
}
