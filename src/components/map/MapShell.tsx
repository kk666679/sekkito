"use client";

import dynamic from "next/dynamic";
import type { PlaceCollection } from "@/lib/geo/types";

const MapClient = dynamic(() => import("./MapClient"), {
  ssr: false,
  loading: () => <div className="h-[min(60dvh,420px)] min-h-[300px] animate-pulse rounded-2xl border border-border bg-muted" aria-label="Memuatkan peta" />,
});

export function MapShell({ collection }: { collection: PlaceCollection }) {
  return <MapClient collection={collection} />;
}
