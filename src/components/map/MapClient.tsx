"use client";

import "leaflet/dist/leaflet.css";
import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from "react-leaflet";
import { useEffect } from "react";
import L from "leaflet";
import type { PlaceCollection, PlaceProps } from "@/lib/geo/types";

const KIND_COLOR: Record<PlaceProps["kind"], string> = {
  STATION: "#0f766e",
  MERCHANT: "#ea580c",
  PRODUCT: "#ea580c",
  HOMESTAY: "#7c3aed",
  RIDE: "#16a34a",
  DRIVER: "#16a34a",
  OPPORTUNITY: "#2563eb",
  FOOD: "#ea580c",
  TRAVEL: "#0d9488",
};

// Fix default marker icons under bundlers (used by other leaflet components).
delete (L.Icon.Default.prototype as unknown as { _getIconUrl?: unknown })._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "/leaflet/marker-icon-2x.png",
  iconUrl: "/leaflet/marker-icon.png",
  shadowUrl: "/leaflet/marker-shadow.png",
});

function FitBounds({ collection }: { collection: PlaceCollection }) {
  const map = useMap();
  useEffect(() => {
    if (!collection.features.length) return;
    const bounds = L.latLngBounds(collection.features.map((f) => [f.geometry.coordinates[1], f.geometry.coordinates[0]]));
    map.fitBounds(bounds.pad(0.2), { maxZoom: 12 });
  }, [collection, map]);
  return null;
}

function ago(iso: string | null) {
  if (!iso) return null;
  const d = Math.floor((Date.now() - new Date(iso).getTime()) / 864e5);
  if (d <= 0) return "Disemak hari ini";
  if (d === 1) return "Disemak semalam";
  return `Disemak ${d} hari lalu`;
}

export default function MapClient({ collection }: { collection: PlaceCollection }) {
  return (
    <MapContainer
      center={[4.8, 103.0]}
      zoom={7}
      scrollWheelZoom={false}
      className="h-[min(60dvh,420px)] min-h-[300px] w-full rounded-2xl border border-border"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <FitBounds collection={collection} />
      {collection.features.map((f) => {
        const [lng, lat] = f.geometry.coordinates;
        const p = f.properties;
        const color = KIND_COLOR[p.kind] ?? "#64748b";
        return (
          <CircleMarker
            key={p.id}
            center={[lat, lng]}
            radius={7}
            pathOptions={{ color, fillColor: color, fillOpacity: 0.9, weight: 2 }}
          >
            <Popup>
              <div style={{ minWidth: 180 }}>
                <div style={{ fontSize: 11, fontWeight: 700, color }}>{p.kind}</div>
                <div style={{ fontWeight: 700, margin: 4 }}>{p.name}</div>
                <div style={{ fontSize: 12, color: "#475569" }}>{p.state}</div>
                {p.priceMyr != null && <div style={{ margin: 4, fontWeight: 600 }}>RM{p.priceMyr}</div>}
                {p.verified && <div style={{ margin: 4, fontSize: 12, color: "#15803d" }}>✓ {ago(p.lastVerifiedAt) ?? "Verified"}</div>}
                <a href={p.href} style={{ display: "inline-block", margin: 8, fontSize: 12, textDecoration: "underline" }}>
                  Open / Open
                </a>
              </div>
            </Popup>
          </CircleMarker>
        );
      })}
    </MapContainer>
  );
}
