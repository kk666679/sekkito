"use client";
import { Icon } from "@/components/icons/Icon";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";

import { api } from "@/lib/api";
import type { Order } from "@/lib/types";
import { Alert, AlertPenerangan, AlertTitle } from "@/components/ui/alert";
import { Card, CardContent } from "@/components/ui/card";

const steps = ["PENDING_PAYMENT", "PAID", "PACKED", "SHIPPED", "DELIVERED"];

function Detail() {
  const id = useSearchParams().get("id") ?? "";
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    if (id) api.getOrder(id).then(setOrder).catch(() => setError(true));
  }, [id]);
  if (!id) return <main className="shell"><Alert variant="destructive"><Icon name="circle-alert" aria-hidden="true" /><AlertTitle>ID pesanan tiada</AlertTitle></Alert></main>;
  if (!order && error) return <main className="shell"><Alert variant="destructive"><Icon name="circle-alert" aria-hidden="true" /><AlertTitle>Pesanan tidak ditemui</AlertTitle><AlertPenerangan>Semak sambungan atau kembali ke senarai pesanan.</AlertPenerangan></Alert></main>;
  if (!order) return <main className="shell text-sm text-muted-foreground">Memuatkan…</main>;
  const idx = steps.indexOf(order.status);
  return (
    <main className="mx-auto max-w-2xl space-y-5 px-4 pb-24 pt-[calc(var(--header-offset)+1rem)]">
      <header>
        <p className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-muted-foreground">
          <Icon name="receipt" size={14} aria-hidden="true" />
          Pesanan
        </p>
        <h1 className="mt-1 text-xl font-bold">{order.merchantName}</h1>
        <p className="mt-1 text-sm text-muted-foreground">#{order.id.slice(0, 8)} · {new Date(order.createdAt).toLocaleString("ms-MY")}</p>
      </header>
      <Card>
        <CardContent>
          <div className="mb-4 flex gap-1" role="img" aria-label={`Kemajuan pesanan: ${Math.max(0, idx + 1)} daripada ${steps.length}`}>
            {steps.map((s, i) => (<div key={s} className={`h-1.5 flex-1 rounded-full ${i <= idx ? "bg-primary" : "bg-muted"}`} />))}
          </div>
          <p className="inline-flex items-center gap-2 text-sm font-medium"><Icon name="package" size={15} aria-hidden="true" />Status: {order.status}</p>
          {order.trackingNo && <p className="mt-1 inline-flex items-center gap-2 text-sm text-muted-foreground"><Icon name="truck" size={15} aria-hidden="true" />Penjejakan: {order.trackingNo}</p>}
          <div className="mt-4 space-y-2 border-t border-border pt-3">
            {order.items.map((it, i) => (
              <div key={i} className="flex justify-between gap-4 text-sm"><span>{it.name} × {it.qty}</span><span className="shrink-0">RM{((it.price * it.qty) / 100).toFixed(2)}</span></div>
            ))}
          </div>
          <div className="mt-3 space-y-1 border-t border-border pt-3 text-sm">
            <div className="flex justify-between"><span className="text-muted-foreground">Subjumlah</span><span>RM{(order.subtotal/100).toFixed(2)}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Penghantaran</span><span>RM{(order.shippingFee/100).toFixed(2)}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Diskaun</span><span>-RM{(order.discount/100).toFixed(2)}</span></div>
            <div className="flex justify-between font-semibold"><span>Jumlah</span><span>RM{(order.total/100).toFixed(2)}</span></div>
          </div>
        </CardContent>
      </Card>
      <p className="text-xs text-muted-foreground">Bayaran dipegang sehingga penjual menandakan pesanan sebagai dihantar. Payout kemudian dikreditkan kepada peniaga.</p>
    </main>
  );
}

export default function OrderDetailPage() {
  return <Suspense fallback={<p className="shell text-sm text-muted-foreground">Memuatkan…</p>}><Detail /></Suspense>;
}
