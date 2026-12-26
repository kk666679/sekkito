import { circle, distance, point } from "@turf/turf";
import type { Feature, Polygon } from "geojson";
import type { PlaceCollection, PlaceFeature } from "./types";

type Coordinates = { lat: number; lng: number };

function validCoordinates({ lat, lng }: Coordinates): boolean {
  return Number.isFinite(lat) && Number.isFinite(lng) && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180;
}

export function hasValidPlaceCoordinates(feature: PlaceFeature): boolean {
  const [lng, lat] = feature.geometry.coordinates;
  return validCoordinates({ lat, lng });
}

export function validPlaceCollection(collection: PlaceCollection): PlaceCollection {
  return {
    ...collection,
    features: collection.features.filter(hasValidPlaceCoordinates),
  };
}

export function distanceToPlaceKm(center: Coordinates, feature: PlaceFeature): number | null {
  if (!validCoordinates(center) || !hasValidPlaceCoordinates(feature)) return null;
  const [lng, lat] = feature.geometry.coordinates;
  return distance(point([center.lng, center.lat]), point([lng, lat]), { units: "kilometers" });
}

export function filterWithinKm(
  collection: PlaceCollection,
  center: Coordinates,
  km: number,
): PlaceFeature[] {
  if (!validCoordinates(center) || !Number.isFinite(km) || km < 0) return [];
  return collection.features.filter((feature) => {
    const distanceKm = distanceToPlaceKm(center, feature);
    return distanceKm !== null && distanceKm <= km;
  });
}

export function radiusPolygon(center: Coordinates, km: number): Feature<Polygon> | null {
  if (!validCoordinates(center) || !Number.isFinite(km) || km <= 0) return null;
  return circle([center.lng, center.lat], km, { steps: 64, units: "kilometers" });
}

export function nearestFeature(
  collection: PlaceCollection,
  center: Coordinates,
): { feature: PlaceFeature; km: number } | null {
  if (!validCoordinates(center)) return null;
  let best: { feature: PlaceFeature; km: number } | null = null;
  for (const feature of collection.features) {
    const km = distanceToPlaceKm(center, feature);
    if (km !== null && (!best || km < best.km)) best = { feature, km };
  }
  return best;
}
