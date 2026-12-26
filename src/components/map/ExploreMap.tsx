"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";

import { Icon } from "@/components/icons/Icon";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import type { Feed } from "@/lib/types";
import { DESTINATION_PRESETS, RIDE_STATES } from "@/lib/ride-locations";
import type { ExploreRouteCollection, PlaceCollection, PlaceFeature } from "@/lib/geo/types";
import { filterWithinKm, radiusPolygon, validPlaceCollection } from "@/lib/geo/spatial";

const EMPTY_COLLECTION: PlaceCollection = { type: "FeatureCollection", features: [] };
const EMPTY_ROUTES: ExploreRouteCollection = { type: "FeatureCollection", features: [] };
const POPULAR_DESTINATIONS: PlaceFeature[] = DESTINATION_PRESETS.map((location) => ({
  type: "Feature",
  geometry: {
    type: "Point",
    coordinates: [location.lng, location.lat],
  },
  properties: {
    id: `popular-destination-${location.id}`,
    kind: "TRAVEL",
    name: location.name,
    state: location.state,
    verified: false,
    lastVerifiedAt: null,
    priceMyr: null,
    href: `/ride/?destination=${encodeURIComponent(location.id)}`,
  },
}));

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isRouteCollection(value: unknown): value is ExploreRouteCollection {
  if (!isRecord(value) || value.type !== "FeatureCollection" || !Array.isArray(value.features)) {
    return false;
  }

  return value.features.every((feature) => {
    if (
      !isRecord(feature) ||
      feature.type !== "Feature" ||
      !isRecord(feature.geometry) ||
      feature.geometry.type !== "LineString" ||
      !Array.isArray(feature.geometry.coordinates) ||
      !isRecord(feature.properties)
    ) {
      return false;
    }

    const properties = feature.properties;
    const coordinates = feature.geometry.coordinates;
    return (
      properties.mode === "RAIL" &&
      typeof properties.id === "string" &&
      typeof properties.name === "string" &&
      typeof properties.source === "string" &&
      coordinates.length >= 2 &&
      coordinates.every(
        (position) =>
          Array.isArray(position) &&
          position.length >= 2 &&
          typeof position[0] === "number" &&
          Number.isFinite(position[0]) &&
          position[0] >= -180 &&
          position[0] <= 180 &&
          typeof position[1] === "number" &&
          Number.isFinite(position[1]) &&
          position[1] >= -90 &&
          position[1] <= 90,
      )
    );
  });
}

const ClusteredMapClient = dynamic(() => import("./ClusteredMapClient"), {
  ssr: false,
  loading: () => (
    <div
      className="h-[min(60dvh,420px)] min-h-[300px] animate-pulse rounded-2xl border border-border bg-muted"
      aria-label="Memuatkan peta"
      role="status"
    />
  ),
});

export function ExploreMap({ feed }: { feed: Feed }) {
  const [radius, setRadius] = useState(0);
  const [center, setCenter] = useState<{ lat: number; lng: number } | null>(null);
  const [focusKind, setFocusKind] = useState<"device" | "destination" | null>(null);
  const [status, setStatus] = useState("");
  const [locating, setLocating] = useState(false);
  const [tileError, setTileError] = useState(false);
  const [webglIssue, setWebglIssue] = useState<string | null>(null);
  const [routeError, setRouteError] = useState<string | null>(null);
  const [routes, setRoutes] = useState(EMPTY_ROUTES);
  const [fitRequest, setFitRequest] = useState(0);

  const baseCollection = useMemo(() => {
    const feedCollection = validPlaceCollection(feed.geojson ?? EMPTY_COLLECTION);
    const feedIds = new Set(feedCollection.features.map(({ properties }) => properties.id));
    return {
      ...feedCollection,
      features: [
        ...feedCollection.features,
        ...POPULAR_DESTINATIONS.filter(({ properties }) => !feedIds.has(properties.id)),
      ],
    };
  }, [feed.geojson]);
  const collection = useMemo<PlaceCollection>(() => {
    if (!center || !radius) return baseCollection;
    return {
      type: "FeatureCollection",
      features: filterWithinKm(baseCollection, center, radius),
    };
  }, [baseCollection, center, radius]);
  const searchArea = useMemo(
    () => (center && radius ? radiusPolygon(center, radius) : null),
    [center, radius],
  );

  const handleTileError = useCallback(() => setTileError(true), []);
  const handleWebGLIssue = useCallback((message: string | null) => setWebglIssue(message), []);

  useEffect(() => {
    const controller = new AbortController();

    async function loadRoutes() {
      try {
        const response = await fetch("/api/explore", {
          cache: "force-cache",
          signal: controller.signal,
        });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const payload: unknown = await response.json();
        if (!isRouteCollection(payload)) {
          throw new Error("Respons bukan FeatureCollection laluan yang sah.");
        }
        setRoutes(payload);
      } catch (error) {
        if (controller.signal.aborted) return;
        setRouteError(error instanceof Error ? error.message : "Ralat tidak diketahui.");
      }
    }

    void loadRoutes();
    return () => controller.abort();
  }, []);

  function useMyLocation() {
    if (!("geolocation" in navigator)) {
      setStatus("Lokasi tidak disokong pada peranti ini.");
      return;
    }

    setLocating(true);
    setStatus("Sedang mendapatkan lokasi semasa…");
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const nextCenter = { lat: position.coords.latitude, lng: position.coords.longitude };
        const nextRadius = radius || 25;
        setCenter(nextCenter);
        setFocusKind("device");
        setRadius(nextRadius);
        setStatus(`Lokasi ditetapkan. Menapis dalam lingkungan ${nextRadius} km.`);
        setLocating(false);
      },
      (error) => {
        const message =
          error.code === error.PERMISSION_DENIED
            ? "Kebenaran lokasi ditolak. Benarkan akses lokasi untuk menggunakan penapis radius."
            : error.code === error.POSITION_UNAVAILABLE
              ? "Lokasi semasa tidak tersedia. Cuba lagi sebentar."
              : "Permintaan lokasi tamat masa. Cuba lagi.";
        setStatus(message);
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 },
    );
  }

  function updateRadius(value: number) {
    setRadius(value);
    setStatus(value ? `Menapis lokasi dalam lingkungan ${value} km.` : "Semua lokasi dipaparkan.");
  }

  function clearLocation() {
    setCenter(null);
    setFocusKind(null);
    setRadius(0);
    setFitRequest((request) => request + 1);
    setStatus("Fokus dan penapis lokasi dikosongkan.");
  }

  function focusDestination(location: (typeof DESTINATION_PRESETS)[number]) {
    setCenter({ lat: location.lat, lng: location.lng });
    setFocusKind("destination");
    setRadius(0);
    setFitRequest((request) => request + 1);
    setStatus(`Peta dipusatkan pada ${location.name}. Pilih penanda untuk merancang perjalanan.`);
  }

  return (
    <section className="card p-4" aria-labelledby="explore-map-heading">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p id="explore-map-heading" className="eyebrow inline-flex items-center gap-2" style={{ margin: 0 }}>
            <Icon name="map" size={14} aria-hidden="true" />
            Peta interaktif
          </p>
          <p className="muted" style={{ margin: 4, fontSize: 13 }}>
            Stesen, destinasi popular, perjalanan, inap dan peniaga Pantai Timur.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" variant="outline" size="sm" onClick={useMyLocation} disabled={locating}>
            <Icon name="locate-fixed" size={16} aria-hidden="true" />
            {locating ? "Mencari lokasi…" : "Lokasi saya"}
          </Button>
          {center && (
            <Button type="button" variant="ghost" size="sm" onClick={clearLocation}>
              {focusKind === "destination" ? "Padam fokus" : "Padam lokasi"}
            </Button>
          )}
          <label className="relative inline-flex items-center">
            <Icon
              name="radius"
              size={15}
              className="pointer-events-none absolute left-3 text-muted-foreground"
              aria-hidden="true"
            />
            <span className="sr-only">Radius penapis</span>
            <select
              className="input"
              style={{ width: 164, padding: "8px 10px 8px 34px" }}
              value={String(radius)}
              onChange={(event) => updateRadius(Number(event.currentTarget.value))}
              aria-label="Radius penapis"
              disabled={!center}
            >
              <option value="0">Semua lokasi</option>
              <option value="10">Dalam 10 km</option>
              <option value="25">Dalam 25 km</option>
              <option value="50">Dalam 50 km</option>
              <option value="100">Dalam 100 km</option>
            </select>
          </label>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setFitRequest((request) => request + 1)}
            aria-label={center ? "Pusatkan peta pada titik fokus" : "Pusatkan peta pada semua lokasi"}
          >
            {center ? "Pusatkan fokus" : "Pusatkan peta"}
          </Button>
        </div>
      </div>

      {status && (
        <p className="muted mb-2 text-xs" role="status" aria-live="polite">
          {status}
        </p>
      )}
      <ClusteredMapClient
        collection={collection}
        routes={routes}
        focus={center}
        focusLabel={focusKind === "destination" ? "Destinasi popular" : "Lokasi anda"}
        radiusArea={searchArea}
        fitRequest={fitRequest}
        onTileError={handleTileError}
        onWebGLIssue={handleWebGLIssue}
      />
      <section className="mt-5 border-t border-border pt-4" aria-labelledby="popular-destinations-heading">
        <div className="mb-3">
          <h3 id="popular-destinations-heading" className="text-base font-semibold">
            Destinasi popular Pantai Timur
          </h3>
          <p className="muted mt-1 text-xs">
            Pilih destinasi untuk memusatkan peta; pilih penanda peta untuk membuka demo perjalanan.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          {RIDE_STATES.map((state) => (
            <div key={state} className="space-y-2">
              <h4 className="text-sm font-semibold">{state}</h4>
              <div className="space-y-1">
                {DESTINATION_PRESETS.filter((location) => location.state === state).map((location) => {
                  const isFocused =
                    focusKind === "destination" &&
                    center?.lat === location.lat &&
                    center.lng === location.lng;
                  return (
                    <Button
                      key={location.id}
                      type="button"
                      variant={isFocused ? "secondary" : "ghost"}
                      size="sm"
                      className="h-auto min-h-10 w-full justify-start whitespace-normal px-2 py-2 text-left"
                      aria-pressed={isFocused}
                      onClick={() => focusDestination(location)}
                    >
                      <Icon name="map-pin" size={14} aria-hidden="true" />
                      <span>{location.name}</span>
                    </Button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>
      <ul className="sr-only" aria-label="Senarai lokasi pada peta">
        {collection.features.map(({ properties }) => {
          const external = !properties.href.startsWith("/");
          return (
            <li key={properties.id}>
              <a
                href={properties.href}
                target={external ? "_blank" : undefined}
                rel={external ? "noopener noreferrer" : undefined}
              >
                {properties.name} · {properties.kind} · {properties.state}
              </a>
            </li>
          );
        })}
      </ul>
      {tileError && (
        <Alert variant="destructive" className="mt-3" role="status">
          <Icon name="map" aria-hidden="true" />
          <span className="text-sm">Sebahagian peta asas tidak dapat dimuatkan. Lokasi masih boleh diterokai.</span>
        </Alert>
      )}
      {webglIssue && (
        <Alert variant="destructive" className="mt-3" role="status">
          <Icon name="map" aria-hidden="true" />
          <span className="text-sm">{webglIssue}</span>
        </Alert>
      )}
      {routeError && (
        <Alert variant="destructive" className="mt-3" role="status">
          <Icon name="map" aria-hidden="true" />
          <span className="text-sm">Data laluan tidak dapat dimuatkan: {routeError}</span>
        </Alert>
      )}
      <p className="muted mt-2 inline-flex items-center gap-1.5" style={{ fontSize: 12 }}>
        <Icon name="map" size={13} aria-hidden="true" />
        {collection.features.length} lokasi pada peta.
      </p>
    </section>
  );
}
