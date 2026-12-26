"use client";

import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";

import { Icon } from "@/components/icons/Icon";
import {
  Alert,
  AlertPenerangan,
  AlertTitle,
} from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogPenerangan,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { CatalogProduct } from "@/lib/directory-products";

type BookingFormValues = {
  checkIn: string;
  checkOut: string;
  guests: string;
  guestName: string;
  guestPhone: string;
  specialReq: string;
};

type BookingFormErrors = Partial<Record<keyof BookingFormValues, string>>;

function localDateValue() {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 10);
}

function StayBookingForm({
  product,
  onClose,
}: {
  product: CatalogProduct;
  onClose: () => void;
}) {
  const [today, setToday] = useState("");
  const [form, setForm] = useState<BookingFormValues>({
    checkIn: "",
    checkOut: "",
    guests: "2",
    guestName: "",
    guestPhone: "",
    specialReq: "",
  });
  const [errors, setErrors] = useState<BookingFormErrors>({});
  const [reviewed, setReviewed] = useState(false);

  useEffect(() => {
    setToday(localDateValue());
  }, []);

  const nights = useMemo(() => {
    if (!form.checkIn || !form.checkOut || form.checkOut <= form.checkIn) return 0;
    return Math.round(
      (Date.parse(`${form.checkOut}T00:00:00`) -
        Date.parse(`${form.checkIn}T00:00:00`)) /
        86_400_000,
    );
  }, [form.checkIn, form.checkOut]);

  function update<K extends keyof BookingFormValues>(
    field: K,
    value: BookingFormValues[K],
  ) {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
    setReviewed(false);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors: BookingFormErrors = {};
    const guests = Number(form.guests);

    if (!form.checkIn) {
      nextErrors.checkIn = "Pilih tarikh daftar masuk.";
    } else if (today && form.checkIn < today) {
      nextErrors.checkIn = "Tarikh daftar masuk mestilah hari ini atau selepasnya.";
    }

    if (!form.checkOut) {
      nextErrors.checkOut = "Pilih tarikh daftar keluar.";
    } else if (form.checkIn && form.checkOut <= form.checkIn) {
      nextErrors.checkOut = "Daftar keluar mesti selepas tarikh daftar masuk.";
    }

    if (!Number.isInteger(guests) || guests < 1 || guests > 20) {
      nextErrors.guests = "Masukkan bilangan tetamu antara 1 hingga 20.";
    }
    if (form.guestName.trim().length < 2) {
      nextErrors.guestName =
        "Nama tetamu mesti mempunyai sekurang-kurangnya 2 aksara.";
    }
    if (form.guestPhone.trim().length < 6) {
      nextErrors.guestPhone =
        "Masukkan nombor telefon yang sah (sekurang-kurangnya 6 aksara).";
    }

    setErrors(nextErrors);
    setReviewed(Object.keys(nextErrors).length === 0);
  }

  const hasErrors = Object.values(errors).some(Boolean);

  return (
    <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-2xl">
      <DialogHeader className="pr-8">
        <DialogTitle>Borang e-booking (prototaip)</DialogTitle>
        <DialogPenerangan>
          {product.name} · {product.stationName}, {product.state}
        </DialogPenerangan>
      </DialogHeader>

      <Alert role="note" className="border-amber-500/30 bg-amber-500/5">
        <Icon name="circle-alert" aria-hidden="true" />
        <AlertTitle>Belum disambungkan kepada tempahan sebenar</AlertTitle>
        <AlertPenerangan>
          Ketersediaan, kapasiti tetamu, kadar akhir dan pembayaran belum
          disahkan. Borang ini hanya prototaip; maklumat tidak dihantar atau
          disimpan.
        </AlertPenerangan>
      </Alert>

      <form
        id="stay-booking-form"
        noValidate
        onSubmit={handleSubmit}
        className="space-y-4"
      >
        {hasErrors && (
          <Alert variant="destructive">
            <Icon name="circle-alert" aria-hidden="true" />
            <AlertTitle>Semak butiran borang</AlertTitle>
            <AlertPenerangan>
              Betulkan medan yang ditandakan sebelum menyemak prototaip.
            </AlertPenerangan>
          </Alert>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="stay-demo-checkin">Daftar masuk</Label>
            <Input
              id="stay-demo-checkin"
              type="date"
              min={today || undefined}
              value={form.checkIn}
              aria-invalid={Boolean(errors.checkIn)}
              aria-describedby={
                errors.checkIn ? "stay-demo-checkin-error" : undefined
              }
              onChange={(event) => {
                const value = event.target.value;
                update("checkIn", value);
                if (form.checkOut && value && form.checkOut <= value) {
                  update("checkOut", "");
                }
              }}
              className="h-11"
            />
            {errors.checkIn && (
              <p id="stay-demo-checkin-error" className="text-xs text-destructive">
                {errors.checkIn}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="stay-demo-checkout">Daftar keluar</Label>
            <Input
              id="stay-demo-checkout"
              type="date"
              min={form.checkIn || today || undefined}
              value={form.checkOut}
              aria-invalid={Boolean(errors.checkOut)}
              aria-describedby={
                errors.checkOut ? "stay-demo-checkout-error" : undefined
              }
              onChange={(event) => update("checkOut", event.target.value)}
              className="h-11"
            />
            {errors.checkOut && (
              <p id="stay-demo-checkout-error" className="text-xs text-destructive">
                {errors.checkOut}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="stay-demo-guests">Bilangan tetamu</Label>
            <Input
              id="stay-demo-guests"
              type="number"
              min={1}
              max={20}
              step={1}
              value={form.guests}
              aria-invalid={Boolean(errors.guests)}
              aria-describedby={
                errors.guests
                  ? "stay-demo-guests-help stay-demo-guests-error"
                  : "stay-demo-guests-help"
              }
              onChange={(event) => update("guests", event.target.value)}
              className="h-11"
            />
            <p id="stay-demo-guests-help" className="text-xs text-muted-foreground">
              Kapasiti sebenar perlu disahkan dengan penyedia.
            </p>
            {errors.guests && (
              <p
                id="stay-demo-guests-error"
                className="text-xs text-destructive"
              >
                {errors.guests}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="stay-demo-name">Nama tetamu</Label>
            <Input
              id="stay-demo-name"
              autoComplete="name"
              value={form.guestName}
              aria-invalid={Boolean(errors.guestName)}
              aria-describedby={
                errors.guestName ? "stay-demo-name-error" : undefined
              }
              onChange={(event) => update("guestName", event.target.value)}
              className="h-11"
            />
            {errors.guestName && (
              <p id="stay-demo-name-error" className="text-xs text-destructive">
                {errors.guestName}
              </p>
            )}
          </div>

          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="stay-demo-phone">Nombor telefon</Label>
            <Input
              id="stay-demo-phone"
              type="tel"
              autoComplete="tel"
              value={form.guestPhone}
              aria-invalid={Boolean(errors.guestPhone)}
              aria-describedby={
                errors.guestPhone ? "stay-demo-phone-error" : undefined
              }
              onChange={(event) => update("guestPhone", event.target.value)}
              className="h-11"
            />
            {errors.guestPhone && (
              <p id="stay-demo-phone-error" className="text-xs text-destructive">
                {errors.guestPhone}
              </p>
            )}
          </div>

          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="stay-demo-special-requests">
              Permintaan khas{" "}
              <span className="font-normal text-muted-foreground">(pilihan)</span>
            </Label>
            <Textarea
              id="stay-demo-special-requests"
              value={form.specialReq}
              onChange={(event) => update("specialReq", event.target.value)}
              placeholder="Contoh: anggaran waktu ketibaan atau keperluan akses."
              rows={3}
            />
          </div>
        </div>

        <div className="space-y-2 rounded-lg border border-border bg-muted/40 p-3 text-sm">
          <div className="flex items-center justify-between gap-3">
            <span className="text-muted-foreground">Malam dipilih</span>
            <span className="font-medium">
              {nights > 0 ? nights : "Belum dipilih"}
            </span>
          </div>
          <p className="text-xs text-muted-foreground">
            {product.priceLabel
              ? `Rujukan direktori: ${product.priceLabel}.`
              : "Tiada kadar disenaraikan dalam direktori."}{" "}
            Kadar dan jumlah akhir belum disahkan; tiada anggaran bayaran dipaparkan.
          </p>
        </div>

        {reviewed && (
          <Alert role="status" className="border-primary/25 bg-primary/5">
            <Icon name="circle-alert" aria-hidden="true" />
            <AlertTitle>Semakan prototaip sahaja</AlertTitle>
            <AlertPenerangan>
              Tiada permintaan tempahan dihantar, ketersediaan disahkan atau
              bayaran diproses.
            </AlertPenerangan>
          </Alert>
        )}

        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose}>
            Tutup
          </Button>
          <Button type="submit" variant="secondary">
            Semak borang (demo)
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  );
}

export function StayBookingDialog({
  product,
  onClose,
}: {
  product: CatalogProduct | null;
  onClose: () => void;
}) {
  return (
    <Dialog
      open={product !== null}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      {product && (
        <StayBookingForm key={product.id} product={product} onClose={onClose} />
      )}
    </Dialog>
  );
}
