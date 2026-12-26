"use client";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { bbox, featureCollection, lineString, point } from "@turf/turf";
import { useEffect, useRef } from "react";
import type { RideMapCollection } from "@/lib/ride-locations";

export type RideMapPoint = {
  id: string;
  name: string;
  lat: number;
  lng: number;
};

export type RideMapSelection = "pickup" | "dropoff";

export type RideIncident = {
  label: string;
  lat: number;
  lng: number;
};

type RideMapProps = {
  pickup: RideMapPoint;
  dropoff: RideMapPoint;
  driver: RideMapPoint | null;
  incidents: RideIncident[];
  selection: RideMapSelection | null;
  places: RideMapCollection | null;
  navigationActive: boolean;
  followDriver: boolean;
  focusRequest: number;
  onMapSelect: (field: RideMapSelection, lat: number, lng: number) => void;
  onUserPan: () => void;
  onTileError: () => void;
};

export default function RideMap({
  pickup,
  dropoff,
  driver,
  incidents,
  selection,
  places,
  navigationActive,
  followDriver,
  focusRequest,
  onMapSelect,
  onUserPan,
  onTileError,
}: RideMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const driverMarkerRef = useRef<L.Marker | null>(null);
  const selectionRef = useRef(selection);
  const onMapSelectRef = useRef(onMapSelect);
  const onUserPanRef = useRef(onUserPan);
  const onTileErrorRef = useRef(onTileError);
  selectionRef.current = selection;
  onMapSelectRef.current = onMapSelect;
  onUserPanRef.current = onUserPan;
  onTileErrorRef.current = onTileError;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const map = L.map(container, { scrollWheelZoom: false }).setView([4.8, 103], 7);
    const tiles = L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
    }).addTo(map);
    const handleTileError = () => onTileErrorRef.current();
    tiles.on("tileerror", handleTileError);
    mapRef.current = map;

    return () => {
      tiles.off("tileerror", handleTileError);
      map.remove();
      mapRef.current = null;
      driverMarkerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const layers = L.featureGroup().addTo(map);
    if (places) {
      L.geoJSON(places, {
        pointToLayer: (feature, latlng) => {
          const color = feature.properties.category === "station" ? "#0f766e" : "#64748b";
          return L.circleMarker(latlng, {
            color,
            fillColor: color,
            fillOpacity: 0.72,
            weight: 1,
            radius: 6,
          }).bindTooltip(feature.properties.name);
        },
      }).addTo(layers);
    }

    const route = lineString(
      [
        [pickup.lng, pickup.lat],
        [dropoff.lng, dropoff.lat],
      ],
      { purpose: "straight-line-demo" },
    );
    L.geoJSON(route, {
      style: {
        color: "#0f766e",
        dashArray: navigationActive ? "12 12" : "8 10",
        className: navigationActive ? "ride-route-line ride-route-line-active" : "ride-route-line",
        opacity: 0.9,
        weight: navigationActive ? 6 : 4,
      },
    }).addTo(layers);

    const selectedPoints = featureCollection([
      point([pickup.lng, pickup.lat], { role: "pickup", name: pickup.name }),
      point([dropoff.lng, dropoff.lat], { role: "dropoff", name: dropoff.name }),
    ]);
    L.geoJSON(selectedPoints, {
      pointToLayer: (feature, latlng) => {
        const color = feature.properties.role === "pickup" ? "#047857" : "#e11d48";
        return L.circleMarker(latlng, {
          color,
          fillColor: color,
          fillOpacity: 0.95,
          weight: 2,
          radius: 9,
        }).bindTooltip(feature.properties.name);
      },
    }).addTo(layers);

    const [minLng, minLat, maxLng, maxLat] = bbox(route);
    if (pickup.lat === dropoff.lat && pickup.lng === dropoff.lng) {
      map.setView([pickup.lat, pickup.lng], 14);
    } else {
      map.fitBounds(
        L.latLngBounds([minLat, minLng], [maxLat, maxLng]).pad(0.2),
        { maxZoom: 12 },
      );
    }

    return () => {
      layers.remove();
    };
  }, [dropoff, navigationActive, places, pickup]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const reportLayers = L.featureGroup().addTo(map);
    if (incidents.length) {
      const reports = featureCollection(
        incidents.map((incident) =>
          point([incident.lng, incident.lat], { label: incident.label }),
        ),
      );
      L.geoJSON(reports, {
        pointToLayer: (feature, latlng) =>
          L.circleMarker(latlng, {
            color: "#b91c1c",
            fillColor: "#ef4444",
            fillOpacity: 0.95,
            weight: 2,
            radius: 8,
          }).bindTooltip(`Laporan demo: ${feature.properties.label}`),
      }).addTo(reportLayers);
    }

    return () => {
      reportLayers.remove();
    };
  }, [incidents]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (!driver) {
      driverMarkerRef.current?.remove();
      driverMarkerRef.current = null;
      return;
    }

    const marker = driverMarkerRef.current;
    if (marker) {
      marker.setLatLng([driver.lat, driver.lng]);
      marker.setTooltipContent(driver.name);
      marker.getElement()?.classList.toggle("ride-driver-marker-active", navigationActive);
    } else {
      driverMarkerRef.current = L.marker([driver.lat, driver.lng], {
        icon: L.divIcon({
          className: navigationActive
            ? "ride-driver-marker ride-driver-marker-active"
            : "ride-driver-marker",
          html: '<span class="ride-driver-glyph" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 11l1.4-4.2A2 2 0 0 1 8.3 5.5h7.4a2 2 0 0 1 1.9 1.3L19 11l1.5 1.3v5.2h-2v-1.7h-13v1.7h-2v-5.2L5 11zm2.2-.3h9.6l-1.1-3.3H8.3l-1.1 3.3zM7 14.6a1.1 1.1 0 1 0 0-2.2 1.1 1.1 0 0 0 0 2.2zm10 0a1.1 1.1 0 1 0 0-2.2 1.1 1.1 0 0 0 0 2.2z"/></svg></span>',
          iconSize: [38, 38],
          iconAnchor: [19, 19],
        }),
        keyboard: false,
        zIndexOffset: 1000,
      })
        .bindTooltip(driver.name)
        .addTo(map);
    }

    if (followDriver) {
      map.panTo([driver.lat, driver.lng], { animate: true, duration: 0.3 });
    }
  }, [driver, followDriver, navigationActive]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || focusRequest === 0) return;

    if (driver && followDriver) {
      map.panTo([driver.lat, driver.lng], { animate: true, duration: 0.4 });
      return;
    }

    const bounds = L.latLngBounds([
      [pickup.lat, pickup.lng],
      [dropoff.lat, dropoff.lng],
    ]);
    map.fitBounds(bounds.pad(0.2), { maxZoom: 12 });
  }, [dropoff, driver, focusRequest, followDriver, pickup]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const handleClick = (event: L.LeafletMouseEvent) => {
      const field = selectionRef.current;
      if (field) onMapSelectRef.current(field, event.latlng.lat, event.latlng.lng);
    };
    const handleDragStart = () => onUserPanRef.current();

    map.on("click", handleClick);
    map.on("dragstart", handleDragStart);
    return () => {
      map.off("click", handleClick);
      map.off("dragstart", handleDragStart);
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (map) map.getContainer().style.cursor = selection ? "crosshair" : "";
  }, [selection]);

  return (
    <div
      ref={containerRef}
      role="application"
      aria-label="Peta interaktif perjalanan"
      className="h-[min(60dvh,500px)] min-h-[340px] w-full rounded-xl border border-border"
    />
  );
}
