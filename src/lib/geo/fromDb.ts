import type { PlaceCollection, PlaceProps } from "./types";

export function toPlaceCollection(
  rows: Array<{
    id: string;
    kind: PlaceProps["kind"];
    title: string;
    state: string;
    lat: number;
    lng: number;
    verified: boolean;
    lastVerifiedAt: string | null;
    priceMyr: number | null;
    href: string;
  }>,
): PlaceCollection {
  return {
    type: "FeatureCollection",
    features: rows.map((r) => ({
      type: "Feature",
      geometry: { type: "Point", coordinates: [r.lng, r.lat] },
      properties: {
        id: r.id,
        kind: r.kind,
        name: r.title,
        state: r.state,
        verified: r.verified,
        lastVerifiedAt: r.lastVerifiedAt,
        priceMyr: r.priceMyr,
        href: r.href,
      },
    })),
  };
}
