"use client";
import { Icon } from "@/components/icons/Icon";
import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";

import { api, postOrQueue } from "@/lib/api";
import type { BookingListing } from "@/lib/types";
import { Alert, AlertPenerangan, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function StayDetail() {
  const id = useSearchParams().get("id") ?? "";
  const [listing, setListing] = useState<BookingListing | null>(null);
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [tetamu, setTetamus] = useState(2);
  const [name, setName] = useState("Aina");
  const [phone, setPhone] = useState("+60100000001");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => { if (id) api.getStay(id).then(setListing).catch(() => null); }, [id]);

  const malams = useMemo(() => {
    if (!checkIn || !checkOut) return 0;
    const n = Math.round((new Date(checkOut).getTime() - new Date(checkIn).getTime()) / 86400000);
    return n > 0 ? n : 0;
  }, [checkIn, checkOut]);

  const total = useMemo(() => {
    if (!listing || malams <= 0) return 0;
    const subtotal = listing.baseHargaPerNight * malams;
    const service = Math.round(subtotal * 0.05);
    return subtotal + (listing.cleaningFee ?? 0) + service;
  }, [listing, malams]);

  async function book(e: React.FormEvent) {
    e.preventDefault();
    if (!listing || malams <= 0) return;
    setBusy(true); setMsg(null);
    const { ok, data, queued } = await postOrQueue(`/api/stays/${listing.id}/book`, {
      guestName: name, guestPhone: phone, checkIn, checkOut, tetamu, idempotencyKey: crypto.randomUUID(),
    });
    setBusy(false);
    if (!ok) { setMsg({ ok: false, text: (data as any)?.error ?? "Tempahan gagal (mungkin tarikh tidak tersedia)." }); return; }
    if (queued) { setMsg({ ok: true, text: "Offline — tempahan disimpan and akan dihantar bila ada isyarat." }); return; }
    const b = data as any;
    setMsg({ ok: true, text: `Tempahan ${b.status === "CONFIRMED" ? "disahkan" : "dihantar"} · kod ${b.code} · RM${(b.total / 100).toFixed(2)}` });
  }

  if (!id) return <p className="shell text-sm text-muted-foreground">ID tiada.</p>;
  if (!listing) return <p className="shell text-sm text-muted-foreground">Memuatkan…</p>;

  return (
    <main className="mx-auto max-w-3xl space-y-5 px-4 pb-24 pt-[calc(var(--header-offset)+1rem)]">
      <header>
        <p className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-muted-foreground">
          <Icon name="map-pin" size={13} aria-hidden="true" />
          {listing.city}, {listing.state}
        </p>
        <h1 className="mt-1 text-2xl font-bold">{listing.name}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{listing.description}</p>
        <div className="mt-3 flex flex-wrap gap-2 text-xs">
          {listing.verified && <Badge variant="secondary" className="gap-1"><Icon name="badge-check" size={12} aria-hidden="true" />Disahkan</Badge>}
          {listing.instantBook ? <Badge variant="secondary" className="gap-1"><Icon name="sparkles" size={12} aria-hidden="true" />Tempahan segera</Badge> : <Badge variant="outline" className="gap-1"><Icon name="clock" size={12} aria-hidden="true" />Perlu kelulusan hos</Badge>}
          {listing.nearStation && <Badge variant="outline" className="gap-1"><Icon name="map-pin" size={12} aria-hidden="true" />Dekat {listing.nearStation}</Badge>}
          <Badge variant="outline" className="gap-1"><Icon name="users" size={12} aria-hidden="true" />Maks {listing.maxTetamus} tetamu</Badge>
        </div>
      </header>

      <div className="grid gap-4 md:grid-cols-5">
        <Card className="md:col-span-3">
          <CardHeader><CardTitle>Butiran penginapan</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <p className="flex items-center gap-2 text-sm"><Icon name="moon" size={15} className="text-muted-foreground" aria-hidden="true" />Harga: <span className="font-semibold">RM{(listing.baseHargaPerNight / 100).toFixed(0)}</span> / malam</p>
            <p className="flex items-center gap-2 text-sm"><Icon name="sparkles" size={15} className="text-muted-foreground" aria-hidden="true" />Fi pembersihan: RM{((listing.cleaningFee ?? 0) / 100).toFixed(0)}</p>
            <p className="flex items-center gap-2 text-sm"><Icon name="calendar-days" size={15} className="text-muted-foreground" aria-hidden="true" />Minimum malam: {listing.minNights}</p>
            <p className="flex items-center gap-2 text-sm"><Icon name="clock" size={15} className="text-muted-foreground" aria-hidden="true" />Daftar masuk: {listing.checkInTime ?? "15:00"} · Daftar keluar: {listing.checkOutTime ?? "11:00"}</p>
            <p className="text-xs text-muted-foreground">Harga akhir dikira mengikut malam. Fi hujung minggu mungkin dikenakan.</p>
          </CardContent>
        </Card>

        <Card className="md:col-span-2">
          <CardHeader><CardTitle className="inline-flex items-center gap-2"><Icon name="calendar-days" size={18} aria-hidden="true" />Tempah penginapan</CardTitle></CardHeader>
          <CardContent>
            <form onSubmit={book} className="space-y-3">
              <div className="space-y-2">
                <Label htmlFor="stay-checkin"><Icon name="calendar-days" size={14} aria-hidden="true" />Daftar masuk</Label>
                <Input id="stay-checkin" type="date" value={checkIn} onChange={(e) => setCheckIn(e.target.value)} required className="h-11" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="stay-checkout"><Icon name="calendar-days" size={14} aria-hidden="true" />Daftar keluar</Label>
                <Input id="stay-checkout" type="date" min={checkIn || undefined} value={checkOut} onChange={(e) => setCheckOut(e.target.value)} required className="h-11" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="stay-guests"><Icon name="users" size={14} aria-hidden="true" />Tetamu</Label>
                <Input id="stay-guests" type="number" min={1} max={listing.maxTetamus} className="h-11" value={tetamu} onChange={(e) => setTetamus(Number(e.target.value))} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="stay-name"><Icon name="user-round" size={14} aria-hidden="true" />Nama</Label>
                <Input id="stay-name" autoComplete="name" className="h-11" value={name} onChange={(e) => setName(e.target.value)} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="stay-phone"><Icon name="phone" size={14} aria-hidden="true" />Telefon</Label>
                <Input id="stay-phone" type="tel" autoComplete="tel" className="h-11" value={phone} onChange={(e) => setPhone(e.target.value)} required />
              </div>
              {malams > 0 && (
                <div className="space-y-1 border-t border-border pt-3 text-sm">
                  <div className="flex justify-between"><span className="text-muted-foreground">RM{(listing.baseHargaPerNight/100).toFixed(0)} × {malams} malam</span><span>RM{((listing.baseHargaPerNight*malams)/100).toFixed(2)}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Pembersihan</span><span>RM{((listing.cleaningFee??0)/100).toFixed(2)}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Fi servis (5%)</span><span>RM{((Math.round(listing.baseHargaPerNight*malams*0.05))/100).toFixed(2)}</span></div>
                  <div className="flex justify-between font-semibold"><span>Jumlah</span><span>RM{(total/100).toFixed(2)}</span></div>
                </div>
              )}
              {msg && (
                <Alert variant={msg.ok ? "default" : "destructive"} className={msg.ok ? "border-primary/25 bg-primary/5" : undefined}>
                  <Icon name={msg.ok ? "circle-check" : "circle-alert"} aria-hidden="true" />
                  <AlertTitle>{msg.ok ? "Permintaan diproses" : "Tempahan tidak berjaya"}</AlertTitle>
                  <AlertPenerangan>{msg.text}</AlertPenerangan>
                </Alert>
              )}
              <Button type="submit" disabled={busy || malams <= 0} size="lg" className="h-12 w-full">
                {busy ? <Icon name="loader-circle" size={16} className="animate-spin" aria-hidden="true" /> : <Icon name="calendar-days" size={16} aria-hidden="true" />}
                {busy ? "Memproses…" : listing.instantBook ? "Tempah sekarang" : "Minta tempahan"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}

export default function StayDetailPage() {
  return <Suspense fallback={<p className="shell text-sm text-muted-foreground">Memuatkan…</p>}><StayDetail /></Suspense>;
}
