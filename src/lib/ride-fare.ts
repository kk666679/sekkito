import { distance, point } from "@turf/turf";

export const RATES = {
  STANDARD: { base: 350, perKm: 120, perMin: 25, minFare: 500 },
  XL: { base: 500, perKm: 180, perMin: 35, minFare: 800 },
  PREMIUM: { base: 800, perKm: 250, perMin: 50, minFare: 1200 },
} as const;

export type VehicleClass = keyof typeof RATES;

export function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number) {
  return distance(point([lng1, lat1]), point([lng2, lat2]), {
    units: "kilometers",
  });
}

export function estimateFare(distanceKm: number, vehicleClass: VehicleClass) {
  const rate = RATES[vehicleClass];
  const estimatedMins = Math.max(5, Math.round(distanceKm * 2.5));
  const rawFare =
    rate.base + Math.round(distanceKm * rate.perKm) + estimatedMins * rate.perMin;
  return Math.max(rate.minFare, rawFare);
}
