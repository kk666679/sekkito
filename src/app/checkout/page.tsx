"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";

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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api";
import { formatMyr } from "@/lib/money";
import type { Cart, CartItem } from "@/lib/types";
import { cn } from "@/lib/utils";

const SHIPPING_PER_MERCHANT_SEN = 800;
const STATES = [
  "Johor",
  "Kedah",
  "Kelantan",
  "Melaka",
  "Negeri Sembilan",
  "Pahang",
  "Perak",
  "Perlis",
  "Pulau Pinang",
  "Sabah",
  "Sarawak",
  "Selangor",
  "Terengganu",
  "W.P. Kuala Lumpur",
  "W.P. Labuan",
  "W.P. Putrajaya",
];

type CheckoutForm = {
  buyerName: string;
  buyerPhone: string;
  line1: string;
  city: string;
  state: string;
  postcode: string;
  promotionCode: string;
};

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

function getCheckoutError(error: unknown) {
  if (!(error instanceof Error)) return "Checkout tidak berjaya. Sila cuba lagi.";
  try {
    const response: unknown = JSON.parse(error.message);
    if (response && typeof response === "object" && "error" in response) {
      const message = response.error;
      if (typeof message === "string") return message;
      return "Butiran checkout tidak sah. Sila semak maklumat penerima dan alamat.";
    }
  } catch {
    return error.message || "Checkout tidak berjaya. Sila cuba lagi.";
  }
  return error.message || "Checkout tidak berjaya. Sila cuba lagi.";
}

export default function CheckoutPage() {
  const router = useRouter();
  const [cart, setCart] = useState<Cart | null>(null);
  const [loadingCart, setLoadingCart] = useState(true);
  const [cartError, setCartError] = useState<string | null>(null);
  const [form, setForm] = useState<CheckoutForm>({
    buyerName: "",
    buyerPhone: "",
    line1: "",
    city: "",
    state: "",
    postcode: "",
    promotionCode: "",
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const idempotencyKey = useRef<string | null>(null);

  const loadCart = useCallback(async () => {
    setLoadingCart(true);
    setCartError(null);
    try {
      setCart(await api.getCart());
    } catch {
      setCartError("Ringkasan troli tidak dapat dimuatkan. Semak sambungan anda dan cuba lagi.");
    } finally {
      setLoadingCart(false);
    }
  }, []);

  useEffect(() => {
    void loadCart();
  }, [loadCart]);

  const merchantGroups = useMemo(() => groupByMerchant(cart?.items ?? []), [cart]);
  const itemCount = (cart?.items ?? []).reduce((sum, item) => sum + item.qty, 0);
  const subtotal = (cart?.items ?? []).reduce(
    (sum, item) => sum + Math.round(item.priceMyr * 100) * item.qty,
    0,
  );
  const shippingEstimate = merchantGroups.length * SHIPPING_PER_MERCHANT_SEN;
  const totalEstimate = subtotal + shippingEstimate;

  function setField(field: keyof CheckoutForm, value: string) {
    idempotencyKey.current = null;
    setForm((current) => ({ ...current, [field]: value }));
    setError(null);
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!cart || cart.items.length === 0 || busy) return;

    setBusy(true);
    setError(null);
    idempotencyKey.current ??= crypto.randomUUID();
    try {
      const result = await api.checkout({
        buyerName: form.buyerName.trim(),
        buyerPhone: form.buyerPhone.trim(),
        address: {
          line1: form.line1.trim(),
          city: form.city.trim(),
          state: form.state,
          postcode: form.postcode.trim(),
        },
        promotionCode: form.promotionCode.trim() || undefined,
        idempotencyKey: idempotencyKey.current,
        payWithWallet: true,
      });
      router.push(`/orders/?session=${encodeURIComponent(result.sessionId)}`);
    } catch (checkoutError) {
      setError(getCheckoutError(checkoutError));
    } finally {
      setBusy(false);
    }
  }

  function textField(
    field: keyof CheckoutForm,
    label: string,
    icon: string,
    options: { placeholder: string; autoComplete?: string; type?: string; minLength?: number; required?: boolean },
  ) {
    return (
      <div className="space-y-2">
        <Label htmlFor={`checkout-${field}`} className="text-foreground/80">
          <Icon name={icon} size={14} aria-hidden="true" />
          {label}
        </Label>
        <Input
          id={`checkout-${field}`}
          className="h-11"
          type={options.type ?? "text"}
          value={form[field]}
          onChange={(event) => setField(field, event.target.value)}
          placeholder={options.placeholder}
          autoComplete={options.autoComplete}
          minLength={options.minLength}
          required={options.required}
          disabled={busy}
        />
      </div>
    );
  }

  return (
    <main className="mx-auto max-w-6xl space-y-6 px-4 pb-24 pt-[calc(var(--header-offset)+1rem)]">
      <header>
        <p className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-muted-foreground">
          <Icon name="credit-card" size={14} aria-hidden="true" />
          Sekkito · Checkout
        </p>
        <h1 className="mt-1 text-2xl font-bold sm:text-3xl">Selesaikan pesanan</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Pesanan akan dipecahkan mengikut peniaga. Sahkan alamat dan jumlah anggaran sebelum membayar.
        </p>
      </header>

      {cartError && (
        <Alert variant="destructive">
          <Icon name="circle-alert" aria-hidden="true" />
          <AlertTitle>Checkout belum dapat disediakan</AlertTitle>
          <AlertPenerangan className="flex flex-wrap items-center justify-between gap-3">
            <span>{cartError}</span>
            <Button type="button" variant="outline" size="sm" onClick={() => void loadCart()}>
              <Icon name="refresh-cw" size={14} aria-hidden="true" />
              Cuba lagi
            </Button>
          </AlertPenerangan>
        </Alert>
      )}

      {!loadingCart && !cartError && cart?.items.length === 0 && (
        <Empty className="border border-dashed border-border bg-card/50 py-12">
          <EmptyHeader>
            <EmptyMedia variant="icon"><Icon name="shopping-bag" aria-hidden="true" /></EmptyMedia>
            <EmptyTitle>Tiada item untuk checkout</EmptyTitle>
            <EmptyPenerangan>Tambah produk ke troli sebelum meneruskan.</EmptyPenerangan>
          </EmptyHeader>
          <EmptyContent>
            <Link href="/local/" className={cn(buttonVariants({ size: "lg" }), "h-11 rounded-full")}>
              <Icon name="store" size={15} aria-hidden="true" />
              Teruskan membeli
            </Link>
          </EmptyContent>
        </Empty>
      )}

      {loadingCart && (
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_22rem]" aria-label="Memuatkan checkout" aria-busy="true">
          <Skeleton className="h-[32rem] w-full rounded-2xl" />
          <Skeleton className="h-80 w-full rounded-2xl" />
        </div>
      )}

      {!loadingCart && !cartError && cart && cart.items.length > 0 && (
        <form onSubmit={submit} className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_22rem]">
          <div className="space-y-5">
            <Card className="rounded-2xl">
              <CardHeader className="border-b">
                <CardTitle className="flex items-center gap-2">
                  <span className="flex size-8 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <Icon name="map-pin" size={16} aria-hidden="true" />
                  </span>
                  Maklumat penghantaran
                </CardTitle>
                <p className="text-sm text-muted-foreground">Alamat ini digunakan untuk semua pesanan dalam checkout ini.</p>
              </CardHeader>
              <CardContent className="grid gap-4 pt-5 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  {textField("buyerName", "Nama penerima", "user-round", {
                    placeholder: "Nama penuh",
                    autoComplete: "name",
                    minLength: 2,
                    required: true,
                  })}
                </div>
                {textField("buyerPhone", "Nombor telefon", "phone", {
                  placeholder: "Contoh: +60 12 345 6789",
                  autoComplete: "tel",
                  type: "tel",
                  minLength: 6,
                  required: true,
                })}
                {textField("line1", "Alamat jalan / kawasan", "map-pin", {
                  placeholder: "Nombor rumah, jalan, taman atau kampung",
                  autoComplete: "street-address",
                  minLength: 3,
                  required: true,
                })}
                {textField("city", "Bandar", "building-2", {
                  placeholder: "Nama bandar",
                  autoComplete: "address-level2",
                  minLength: 2,
                  required: true,
                })}
                <div className="space-y-2">
                  <Label htmlFor="checkout-state" className="text-foreground/80">
                    <Icon name="map-pin" size={14} aria-hidden="true" />
                    Negeri
                  </Label>
                  <select
                    id="checkout-state"
                    className="border-input bg-background focus-visible:border-ring focus-visible:ring-ring/50 h-11 w-full rounded-lg border px-3 text-sm outline-none focus-visible:ring-3 disabled:cursor-not-allowed disabled:opacity-50"
                    autoComplete="address-level1"
                    value={form.state}
                    onChange={(event) => setField("state", event.target.value)}
                    required
                    disabled={busy}
                  >
                    <option value="" disabled>Pilih negeri</option>
                    {STATES.map((state) => <option key={state} value={state}>{state}</option>)}
                  </select>
                </div>
                {textField("postcode", "Poskod", "tag", {
                  placeholder: "Contoh: 15000",
                  autoComplete: "postal-code",
                  minLength: 4,
                  required: true,
                })}
              </CardContent>
            </Card>

            <Card className="rounded-2xl">
              <CardHeader className="border-b">
                <CardTitle className="flex items-center gap-2">
                  <span className="flex size-8 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <Icon name="ticket-percent" size={16} aria-hidden="true" />
                  </span>
                  Kod promosi
                </CardTitle>
                <p className="text-sm text-muted-foreground">Kod yang layak akan disahkan untuk setiap peniaga semasa checkout.</p>
              </CardHeader>
              <CardContent className="pt-5">
                {textField("promotionCode", "Kod promosi (pilihan)", "tag", {
                  placeholder: "Masukkan kod promosi",
                  required: false,
                })}
              </CardContent>
            </Card>

            <Card className="rounded-2xl border-primary/20 bg-primary/[0.03]">
              <CardContent className="flex items-start gap-3 py-4">
                <Icon name="shield-check" size={18} className="mt-0.5 shrink-0 text-primary" aria-hidden="true" />
                <div>
                  <p className="text-sm font-medium">Semak sebelum membuat bayaran</p>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    Jumlah akhir dikira oleh pelayan. Wallet dalaman demo akan didebitkan jika checkout berjaya.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          <aside className="lg:sticky lg:top-[calc(var(--header-offset)+1rem)]">
            <Card className="rounded-2xl">
              <CardHeader>
                <CardTitle className="flex items-center justify-between gap-2">
                  Ringkasan pesanan
                  <Badge variant="secondary" className="rounded-full">{itemCount} item</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="max-h-64 space-y-3 overflow-y-auto pr-1">
                  {merchantGroups.map((group) => (
                    <section key={group.id} className="space-y-2">
                      <h2 className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                        <Icon name="store" size={12} aria-hidden="true" />
                        {group.name}
                      </h2>
                      {group.items.map((item) => (
                        <div key={item.id} className="flex items-center gap-3">
                          <div className="relative size-12 shrink-0 overflow-hidden rounded-lg bg-muted">
                            {item.imageUrl ? (
                              <Image src={item.imageUrl} alt="" fill sizes="48px" className="object-cover" />
                            ) : (
                              <div className="flex size-full items-center justify-center text-muted-foreground/60">
                                <Icon name="package" size={17} aria-hidden="true" />
                              </div>
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="line-clamp-1 text-sm font-medium">{item.name}</p>
                            <p className="text-xs text-muted-foreground">Kuantiti {item.qty}</p>
                          </div>
                          <p className="shrink-0 text-sm font-medium tabular-nums">
                            {formatMyr(Math.round(item.priceMyr * 100) * item.qty)}
                          </p>
                        </div>
                      ))}
                    </section>
                  ))}
                </div>

                <div className="space-y-2 border-t pt-4 text-sm">
                  <div className="flex justify-between gap-3">
                    <span className="text-muted-foreground">Subjumlah</span>
                    <span className="tabular-nums">{formatMyr(subtotal)}</span>
                  </div>
                  <div className="flex justify-between gap-3">
                    <span className="text-muted-foreground">Anggaran penghantaran</span>
                    <span className="tabular-nums">{formatMyr(shippingEstimate)}</span>
                  </div>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    RM8 bagi setiap peniaga dalam demo. Diskaun promosi yang layak ditolak selepas pengesahan.
                  </p>
                  <div className="flex justify-between gap-3 border-t pt-3 font-semibold">
                    <span>Anggaran jumlah</span>
                    <span className="text-base tabular-nums">{formatMyr(totalEstimate)}</span>
                  </div>
                </div>

                <div className="rounded-xl border border-border bg-muted/30 p-3">
                  <div className="flex items-center gap-2 text-sm font-medium">
                    <Icon name="credit-card" size={15} aria-hidden="true" />
                    Wallet dalaman (demo)
                  </div>
                  <p className="mt-1 pl-6 text-xs leading-relaxed text-muted-foreground">
                    Bayaran simulasi menggunakan baki wallet demo. FPX dan e-wallet sebenar belum disambungkan.
                  </p>
                </div>

                {error && (
                  <Alert variant="destructive">
                    <Icon name="circle-alert" aria-hidden="true" />
                    <AlertTitle>Checkout tidak berjaya</AlertTitle>
                    <AlertPenerangan>{error}</AlertPenerangan>
                  </Alert>
                )}

                <Button type="submit" disabled={busy || loadingCart} size="lg" className="h-12 w-full rounded-full" aria-busy={busy}>
                  {busy ? (
                    <Icon name="loader-circle" size={16} className="animate-spin" aria-hidden="true" />
                  ) : (
                    <Icon name="credit-card" size={16} aria-hidden="true" />
                  )}
                  {busy ? "Memproses…" : "Bayar dengan Wallet demo"}
                </Button>
                <Link href="/local/cart/" className={cn(buttonVariants({ variant: "ghost" }), "h-10 w-full rounded-full")}>
                  Kembali ke troli
                </Link>
                <p className="text-center text-xs text-muted-foreground">
                  Jumlah akhir dan kelayakan promosi disahkan semasa checkout.
                </p>
              </CardContent>
            </Card>
          </aside>
        </form>
      )}
    </main>
  );
}
