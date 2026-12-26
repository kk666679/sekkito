"use client";
import { Icon } from "@/components/icons/Icon";
import { useEffect, useState } from "react";
import Link from "next/link";

import { api } from "@/lib/api";
import type { Order } from "@/lib/types";
import { Alert, AlertPenerangan, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardPenerangan,
  CardTitle,
} from "@/components/ui/card";
import {
  Empty,
  EmptyContent,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  EmptyPenerangan,
} from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

const statusLabel: Record<string, string> = { PENDING_PAYMENT: "Pending bayaran", PAID: "Dibayar", PACKED: "Dibungkus", SHIPPED: "Dihantar", DELIVERED: "Completed", CANCELLED: "Cancel", REFUNDED: "Refund" };

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  useEffect(() => {
    api.getOrders().then(setOrders).catch(() => setError(true)).finally(() => setLoading(false));
  }, []);

  return (
    <main className="mx-auto max-w-3xl space-y-5 px-4 pb-24 pt-[calc(var(--header-offset)+1rem)]">
      <header>
        <p className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-muted-foreground">
          <Icon name="receipt" size={14} aria-hidden="true" />
          Sekkito
        </p>
        <h1 className="mt-1 text-2xl font-bold">Pesanan</h1>
        <p className="mt-1 text-sm text-muted-foreground">Setiap peniaga mempunyai pesanan sendiri. Status dan penjejakan dipaparkan di sini.</p>
      </header>
      {error && (
        <Alert variant="destructive">
          <Icon name="circle-alert" aria-hidden="true" />
          <AlertTitle>Pesanan tidak dapat dimuatkan</AlertTitle>
          <AlertPenerangan>Semak sambungan anda dan cuba lagi.</AlertPenerangan>
        </Alert>
      )}
      {loading && <div className="space-y-3" aria-label="Memuatkan pesanan" aria-busy="true"><Skeleton className="h-24 w-full rounded-xl" /><Skeleton className="h-24 w-full rounded-xl" /></div>}
      {!loading && !error && orders.length === 0 && (
        <Empty className="border border-dashed border-border">
          <EmptyHeader>
            <EmptyMedia variant="icon"><Icon name="package" aria-hidden="true" /></EmptyMedia>
            <EmptyTitle>Belum ada pesanan</EmptyTitle>
            <EmptyPenerangan>Pesanan anda akan muncul di sini selepas checkout.</EmptyPenerangan>
          </EmptyHeader>
          <EmptyContent>
            <Link className={cn(buttonVariants({ size: "lg" }), "h-11")} href="/local/"><Icon name="shopping-bag" size={14} aria-hidden="true" />Mula membeli</Link>
          </EmptyContent>
        </Empty>
      )}
      <div className="space-y-3">
        {orders.map((o) => (
          <Link key={o.id} href={`/orders/detail/?id=${o.id}`} className="group block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <Card className="transition-colors group-hover:border-primary/35">
              <CardContent className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <CardPenerangan className="inline-flex items-center gap-1.5 text-xs"><Icon name="receipt" size={12} aria-hidden="true" />{o.merchantName} · {new Date(o.createdAt).toLocaleString("ms-MY")}</CardPenerangan>
                  <CardTitle className="mt-1">{o.items.map((i) => `${i.name} ×${i.qty}`).join(", ")}</CardTitle>
                  <p className="mt-1 text-sm text-muted-foreground">RM{(o.total / 100).toFixed(2)}</p>
                </div>
                <Badge variant={o.status === "CANCELLED" || o.status === "REFUNDED" ? "secondary" : "outline"} className="shrink-0 gap-1">
                  {statusLabel[o.status] ?? o.status}
                  <Icon name="chevron-right" size={12} aria-hidden="true" />
                </Badge>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </main>
  );
}
