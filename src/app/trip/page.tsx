"use client";
import { Icon } from "@/components/icons/Icon";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";

import { apiFetch } from "@/lib/api";

type Trip = {
  id: string;
  status: string;
  pickupLat: number;
  pickupLng: number;
  dropoffLat: number;
  dropoffLng: number;
  fareCents?: number | null;
};

function TripDetail() {
  const params = useSearchParams();
  const id = params.get("id") ?? "";
  const [trip, setTrip] = useState<Trip | null>(null);
  const [error, setError] = useState<string>("");

  useEffect(() => {
    if (!id) return;
    void apiFetch<Trip>(`/trips/${id}`)
      .then(setTrip)
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load trip"));
  }, [id]);

  return (
    <div className="shell">
    <section className="card">
      <p className="eyebrow inline-flex items-center gap-2"><Icon name="car" size={14} aria-hidden="true" />Trip</p>
      <h1 className="mt-2 text-2xl font-bold text-white">{id || "Trip"}</h1>
      {!id && <p className="mt-4 text-sm text-white/70">Missing trip id.</p>}
      {error && <p className="mt-4 text-sm text-red-300">{error}</p>}
      {!error && id && !trip && <p className="mt-4 inline-flex items-center gap-2 text-sm text-white/70"><Icon name="clock" size={14} aria-hidden="true" />Memuatkan perjalanan...</p>}
      {trip && (
        <dl className="mt-4 grid gap-3 text-sm">
          <div>
            <dt className="inline-flex items-center gap-2 font-semibold"><Icon name="clock" size={14} aria-hidden="true" />Status</dt>
            <dd>{trip.status}</dd>
          </div>
          <div>
            <dt className="inline-flex items-center gap-2 font-semibold"><Icon name="map-pin" size={14} aria-hidden="true" />Ambil</dt>
            <dd>
              {trip.pickupLat}, {trip.pickupLng}
            </dd>
          </div>
          <div>
            <dt className="inline-flex items-center gap-2 font-semibold"><Icon name="navigation" size={14} aria-hidden="true" />Dropoff</dt>
            <dd>
              {trip.dropoffLat}, {trip.dropoffLng}
            </dd>
          </div>
          <div>
            <dt className="inline-flex items-center gap-2 font-semibold"><Icon name="receipt" size={14} aria-hidden="true" />Fare</dt>
            <dd>{trip.fareCents != null ? `RM ${(trip.fareCents / 100).toFixed(2)}` : "Pending"}</dd>
          </div>
        </dl>
      )}
      <p className="muted mt-6">
        This page renders in the static shell and loads live trip data from the Sekkito API.
      </p>
    </section>
    </div>
  );
}

export default function TripPage() {
  return (
    <Suspense fallback={<section className="card"><p className="inline-flex items-center gap-2 text-sm text-muted-foreground"><Icon name="clock" size={14} aria-hidden="true" />Memuatkan perjalanan...</p></section>}>
      <TripDetail />
    </Suspense>
  );
}
