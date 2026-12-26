"use client";

import { useState } from "react";
import { getCurrentPosition, type Coordinates } from "@/lib/geo";
import { apiFetch } from "@/lib/api";

type RideResponse = { id: string; status: string };

export function RideRequestForm() {
  const [pickup, setAmbil] = useState<Coordinates | null>(null);
  const [dropoffLat, setDropoffLat] = useState("");
  const [dropoffLng, setDropoffLng] = useState("");
  const [status, setStatus] = useState<string>("");
  const [loading, setLoading] = useState(false);

  async function useCurrentLokasi() {
    setStatus("Meminta lokasi...");
    try {
      const coords = await getCurrentPosition();
      setAmbil(coords);
      setStatus(`Lokasi jemputan ditetapkan (${coords.lat.toFixed(5)}, ${coords.lng.toFixed(5)})`);
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Lokasi tidak tersedia");
    }
  }

  async function submit() {
    if (!pickup) {
      setStatus("Tetapkan lokasi jemputan dahulu.");
      return;
    }
    const lat = Number(dropoffLat);
    const lng = Number(dropoffLng);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
      setStatus("Masukkan koordinat destinasi yang sah.");
      return;
    }

    setLoading(true);
    setStatus("Meminta perjalanan...");
    try {
      const trip = await apiFetch<RideResponse>("/trips", {
        method: "POST",
        body: JSON.stringify({
          pickupLat: pickup.lat,
          pickupLng: pickup.lng,
          dropoffLat: lat,
          dropoffLng: lng,
        }),
      });
      setStatus(`Perjalanan diminta: ${trip.id} (${trip.status})`);
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Permintaan gagal");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="card">
      <h2 className="text-lg font-semibold">Minta perjalanan</h2>
      <p className="mt-1 text-sm text-slate-600">
        Menggunakan lokasi peranti untuk jemputan and memanggil API Sekkito.
      </p>

      <div className="mt-4 flex flex-wrap gap-3">
        <button type="button" className="btn-secondary" onClick={() => void useCurrentLokasi()}>
          Guna lokasi semasa
        </button>
        {pickup && (
          <span className="self-center text-sm text-slate-700">
            {pickup.lat.toFixed(5)}, {pickup.lng.toFixed(5)}
          </span>
        )}
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <label className="label">
          Latitud destinasi
          <input
            className="input"
            inputMode="decimal"
            value={dropoffLat}
            onChange={(e) => setDropoffLat(e.target.value)}
            placeholder="5.3117"
          />
        </label>
        <label className="label">
          Longitud destinasi
          <input
            className="input"
            inputMode="decimal"
            value={dropoffLng}
            onChange={(e) => setDropoffLng(e.target.value)}
            placeholder="103.1324"
          />
        </label>
      </div>

      <div className="mt-4 flex items-center gap-3">
        <button type="button" className="btn-primary" onClick={() => void submit()} disabled={loading}>
          {loading ? "Meminta..." : "Minta perjalanan"}
        </button>
        {status && <p className="text-sm text-slate-700">{status}</p>}
      </div>
    </section>
  );
}
