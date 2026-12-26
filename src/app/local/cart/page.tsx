"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";

import { Icon } from "@/components/icons/Icon";
import { Alert, AlertPenerangan, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Empty,
  EmptyContent,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  EmptyPenerangan,
} from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api";
import { formatMyr } from "@/lib/money";
import type { Cart, CartItem } from "@/lib/types";
import { cn } from "@/lib/utils";

type MerchantGroup = { id: string; name: string; items: CartItem[] };

function groupByMerchant(items: CartItem[]): MerchantGroup[] {
  const groups = new Map<string, MerchantGroup>();
  for (const item of items) {
    const group = groups.get(item.merchantId) ?? {
      id: item.merchantId,
      name: item.merchantName || "Peniaga",
      items: [],
    };
    group.items.push(item);
    groups.set(item.merchantId, group);
  }
  return [...groups.values()];
}

function itemSubtotalSen(item: CartItem) {
  return Math.round(item.priceMyr * 100) * item.qty;
}

export default function CartPage() {
  const [cart, setCart] = useState<Cart>({ items: [] });
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [updateError, setUpdateError] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const loadCart = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      setCart(await api.getCart());
    } catch {
      setLoadError("Troli tidak dapat dimuatkan. Semak sambungan anda dan cuba lagi.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCart();
  }, [loadCart]);

  const merchantGroups = useMemo(() => groupByMerchant(cart.items), [cart.items]);
  const subtotal = cart.items.reduce((sum, item) => sum + itemSubtotalSen(item), 0);
  const itemCount = cart.items.reduce((sum, item) => sum + item.qty, 0);

  async function setQty(itemId: string, qty: number) {
    setUpdateError(null);
    setUpdatingId(itemId);
    try {
      await api.updateCartItem(itemId, qty);
      setCart(await api.getCart());
    } catch {
      setUpdateError("Kuantiti tidak dapat dikemas kini. Troli mungkin belum berubah; cuba muat semula.");
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <main className="mx-auto max-w-6xl space-y-6 px-4 pb-24 pt-[calc(var(--header-offset)+1rem)]">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-muted-foreground">
            <Icon name="shopping-cart" size={14} aria-hidden="true" />
            Sekkito · E-dagang
          </p>
          <h1 className="mt-1 text-2xl font-bold sm:text-3xl">Troli anda</h1>
          <p className="mt-1 max-w-xl text-sm text-muted-foreground">
            Semak item sebelum checkout. Pesanan dan caj penghantaran dikira berasingan bagi setiap peniaga.
          </p>
        </div>
        {!loading && !loadError && cart.items.length > 0 && (
          <Badge variant="secondary" className="h-7 gap-1.5 rounded-full px-3">
            <Icon name="package" size={13} aria-hidden="true" />
            {itemCount} item
          </Badge>
        )}
      </header>

      {(loadError || updateError) && (
        <Alert variant="destructive">
          <Icon name="circle-alert" aria-hidden="true" />
          <AlertTitle>Troli perlu dimuat semula</AlertTitle>
          <AlertPenerangan className="flex flex-wrap items-center justify-between gap-3">
            <span>{loadError ?? updateError}</span>
            <Button type="button" variant="outline" size="sm" onClick={() => void loadCart()}>
              <Icon name="refresh-cw" size={14} aria-hidden="true" />
              Cuba lagi
            </Button>
          </AlertPenerangan>
        </Alert>
      )}

      {loading && (
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]" aria-label="Memuatkan troli" aria-busy="true">
          <div className="space-y-4">
            <Skeleton className="h-48 w-full rounded-2xl" />
            <Skeleton className="h-48 w-full rounded-2xl" />
          </div>
          <Skeleton className="h-56 w-full rounded-2xl" />
        </div>
      )}

      {!loading && !loadError && cart.items.length === 0 && (
        <Empty className="border border-dashed border-border bg-card/50 py-12">
          <EmptyHeader>
            <EmptyMedia variant="icon"><Icon name="shopping-bag" aria-hidden="true" /></EmptyMedia>
            <EmptyTitle>Troli anda masih kosong</EmptyTitle>
            <EmptyPenerangan>Terokai produk tempatan dan tambah item yang anda suka.</EmptyPenerangan>
          </EmptyHeader>
          <EmptyContent>
            <Link href="/local/" className={cn(buttonVariants({ size: "lg" }), "h-11 rounded-full")}>
              <Icon name="store" size={15} aria-hidden="true" />
              Teruskan membeli
            </Link>
          </EmptyContent>
        </Empty>
      )}

      {!loading && !loadError && cart.items.length > 0 && (
        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <section aria-label="Item dalam troli" className="space-y-4">
            {merchantGroups.map((group) => (
              <Card key={group.id} className="overflow-hidden rounded-2xl">
                <CardHeader className="border-b bg-muted/30 px-4 py-3 sm:px-5">
                  <CardTitle className="inline-flex items-center gap-2 text-sm">
                    <Icon name="store" size={14} aria-hidden="true" />
                    {group.name}
                    <Badge variant="outline" className="ml-auto font-normal">
                      {group.items.length} produk
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="divide-y p-0">
                  {group.items.map((item) => {
                    const isUpdating = updatingId === item.id;
                    return (
                      <article key={item.id} className="flex gap-3 p-4 sm:gap-4 sm:p-5">
                        <div className="relative size-20 shrink-0 overflow-hidden rounded-xl bg-muted sm:size-24">
                          {item.imageUrl ? (
                            <Image
                              src={item.imageUrl}
                              alt={item.name}
                              fill
                              sizes="96px"
                              className="object-cover"
                            />
                          ) : (
                            <div className="flex size-full items-center justify-center text-muted-foreground/60">
                              <Icon name="package" size={28} aria-hidden="true" />
                            </div>
                          )}
                        </div>
                        <div className="flex min-w-0 flex-1 flex-col justify-between gap-3 sm:flex-row sm:items-center">
                          <div className="min-w-0">
                            <h2 className="line-clamp-2 font-medium leading-snug">{item.name}</h2>
                            <p className="mt-1 text-sm text-muted-foreground">
                              {formatMyr(Math.round(item.priceMyr * 100))} <span aria-hidden="true">·</span> seunit
                            </p>
                          </div>
                          <div className="flex items-center justify-between gap-3 sm:justify-end">
                            <div className="inline-flex h-10 items-center rounded-full border border-border bg-background">
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="size-10 rounded-full"
                                aria-label={item.qty <= 1 ? `Buang ${item.name} daripada troli` : `Kurangkan kuantiti ${item.name}`}
                                disabled={updatingId !== null}
                                onClick={() => void setQty(item.id, item.qty - 1)}
                              >
                                <Icon name={item.qty <= 1 ? "trash" : "minus"} size={15} aria-hidden="true" />
                              </Button>
                              <span className="min-w-8 text-center text-sm font-medium tabular-nums" aria-label={`Kuantiti ${item.qty}`}>
                                {isUpdating ? <span className="sr-only">Mengemas kini</span> : item.qty}
                                {isUpdating && <span aria-hidden="true">…</span>}
                              </span>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="size-10 rounded-full"
                                aria-label={`Tambah kuantiti ${item.name}`}
                                disabled={updatingId !== null || item.qty >= 99}
                                onClick={() => void setQty(item.id, item.qty + 1)}
                              >
                                <Icon name="plus" size={15} aria-hidden="true" />
                              </Button>
                            </div>
                            <p className="min-w-20 text-right font-semibold tabular-nums">
                              {formatMyr(itemSubtotalSen(item))}
                            </p>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </CardContent>
              </Card>
            ))}
            <Link href="/local/" className={cn(buttonVariants({ variant: "outline" }), "h-10 rounded-full")}>
              <Icon name="arrow-right" className="rotate-180" size={15} aria-hidden="true" />
              Tambah item lain
            </Link>
          </section>

          <aside className="lg:sticky lg:top-[calc(var(--header-offset)+1rem)]">
            <Card className="rounded-2xl">
              <CardHeader>
                <CardTitle>Ringkasan troli</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between gap-3 text-sm">
                  <span className="text-muted-foreground">Item ({itemCount})</span>
                  <span className="font-medium tabular-nums">{formatMyr(subtotal)}</span>
                </div>
                <div className="flex justify-between gap-3 text-sm">
                  <span className="text-muted-foreground">Peniaga</span>
                  <span>{merchantGroups.length}</span>
                </div>
                <p className="border-t pt-3 text-xs leading-relaxed text-muted-foreground">
                  Penghantaran dan kod promosi akan disemak semasa checkout. Setiap peniaga menghasilkan pesanan berasingan.
                </p>
                <Link href="/checkout/" className={cn(buttonVariants({ size: "lg" }), "h-12 w-full rounded-full")}>
                  Teruskan ke checkout
                  <Icon name="arrow-right" size={16} aria-hidden="true" />
                </Link>
                <p className="flex items-center justify-center gap-1.5 text-center text-xs text-muted-foreground">
                  <Icon name="shield-check" size={13} aria-hidden="true" />
                  Semak butiran sebelum membuat bayaran
                </p>
              </CardContent>
            </Card>
          </aside>
        </div>
      )}
    </main>
  );
}
