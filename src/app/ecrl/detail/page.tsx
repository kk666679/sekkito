"use client";
import Link from "next/link";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { api } from "@/lib/api";
import { getCachedStations } from "@/lib/preferences";
import { FALLBACK_STATIONS } from "@/lib/sample-data";
import type { Station } from "@/lib/types";
import { ShareButton } from "@/components/ShareButton";
import { getCurrentPosition } from "@/lib/geo";
import { ECRL_DIRECTORY } from "@/lib/ecrl-directory";
import { stationSlugDariCode } from "@/lib/directory-feed";

function StationDetail() {
  const params = useSearchParams();
  const code = (params.get("code") ?? "").toUpperCase();
  const [station, setStation] = useState<Station | null>(null);
  const [status, setStatus] = useState("");

  useEffect(() => {
    void (async () => {
      const cached = await getCachedStations();
      const pool = cached?.length ? cached : FALLBACK_STATIONS;
      const found = pool.find((s) => s.code.toUpperCase() === code) ?? null;
      setStation(found);
      try {
        const remote = await api.getStations();
        const remoteFound = remote.find((s) => s.code.toUpperCase() === code);
        if (remoteFound) setStation(remoteFound);
      } catch {
        // fallback/cached
      }
    })();
  }, [code]);

  async function checkDistance() {
    if (!station) return;
    setStatus("Minta kebenaran lokasi...");
    try {
      const pos = await getCurrentPosition();
      const d = haversineKm(pos.lat, pos.lng, station.lat, station.lng);
      setStatus(`Anggaran jarak ke stesen: ${d.toFixed(2)} km.`);
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Lokasi tidak tersedia.");
    }
  }

  if (!code) {
    return <section className="card"><p> Kod stesen tiada. / Missing station code.</p></section>;
  }

  if (!station) {
    return <section className="card"><p>Stesen tidak ditemui. / Station not found.</p></section>;
  }

  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${station.lat},${station.lng}`;
  const stationSlug = stationSlugDariCode(station.code);
  const nearby = stationSlug
    ? ECRL_DIRECTORY.filter((p) => p.stationSlug === stationSlug).slice(0, 8)
    : [];

  return (
    <section className="space-y-4">
      <div className="card">
        <p className="eyebrow">ECRL Station</p>
        <h1 className="mt-2 text-3xl font-bold text-foreground">{station.name}</h1>
        <p className="muted mt-1">{station.state} · {station.code}{station.isExpress ? " · Express" : ""}</p>

        <dl className="mt-5 grid gap-3 text-sm">
          <div>
            <dt className="font-semibold">Koordinat / Coordinates</dt>
            <dd>{station.lat}, {station.lng}</dd>
          </div>
          <div>
            <dt className="font-semibold">Zon pickup / Ambil zone</dt>
            <dd>Guna pintu masuk utama stesen; sahkan papan tanda pickup setempat. / Use main station entrance; confirm local pickup signage.</dd>
          </div>
          <div>
            <dt className="font-semibold">Feeder / Last-mile</dt>
            <dd>Tempah SekkitoRide untuk sambungan terakhir. / Book SekkitoRide for last-mile connection.</dd>
          </div>
        </dl>

        <div className="mt-5 flex flex-wrap gap-3">
          <Link className="btn-primary" href={`/ride/?station=${encodeURIComponent(station.code)}`}>Tempah teksi · Book ride</Link>
          <button type="button" className="btn-secondary" onClick={() => void checkDistance()}>Semak jarak · Check distance</button>
          <a className="btn-secondary" href={mapUrl} target="_blank" rel="noreferrer">Open peta · Open map</a>
          {stationSlug && <Link className="btn-secondary" href={`/directory/?station=${encodeURIComponent(stationSlug)}`}>Direktori sekitar · Nearby directory</Link>}
          <ShareButton
            title={`Sekkito - ${station.name} station`}
            text={`Ambil info for ${station.name} (${station.state}) on Sekkito.`}
          />
        </div>
        {status && <p role="status" aria-live="polite" className="mt-4 text-sm text-foreground/80">{status}</p>}
      </div>

      {nearby.length > 0 && (
        <div className="card">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold">Sekitar stesen / Near this station</h2>
              <p className="muted mt-1 text-sm">Makan, inap & tempat dari direktori ECRL.</p>
            </div>
            {stationSlug && <Link className="btn-secondary" href={`/directory/?station=${encodeURIComponent(stationSlug)}`}>Lihat semua</Link>}
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {nearby.map((p) => (
              <a key={p.sourceUrl} href={p.sourceUrl} target="_blank" rel="noreferrer" className="rounded-xl border border-border p-3 transition hover:border-primary/40 hover:bg-white/[0.025]">
                <p className="text-[11px] uppercase tracking-wide text-muted-foreground">{p.category}{p.hiddenGem ? " · gem" : ""}</p>
                <p className="mt-1 font-medium text-foreground">{p.name}</p>
                <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{p.description}</p>
                {p.snippet && <p className="mt-2 text-xs text-muted-foreground">{p.snippet}</p>}
              </a>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const toRad = (v: number) => (v * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export default function EcrlDetailPage() {
  return (
    <Suspense fallback={<section className="card"><p className="muted">Loading station...</p></section>}>
      <StationDetail />
    </Suspense>
  );
}
