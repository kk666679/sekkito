import { ECRL_DIRECTORY, type DirectoryPlace, type DirectoryCategory } from "@/lib/ecrl-directory";
import type { Feed, ListingDTO } from "@/lib/types";
import type { PlaceCollection, PlaceProps } from "@/lib/geo/types";

export type DirectoryListingKind = "STAY" | "FOOD" | "TRAVEL";

export const DIRECTORY_KIND_LABEL: Record<DirectoryListingKind, string> = {
  STAY: "Inap",
  FOOD: "Makan",
  TRAVEL: "Tempat",
};

const STATION_COORDS: Record<string, { lat: number; lng: number; state: string }> = {
  "port-klang": { lat: 2.9997, lng: 101.3928, state: "Selangor" },
  kapar: { lat: 3.1375, lng: 101.3733, state: "Selangor" },
  "puncak-alam": { lat: 3.2386, lng: 101.4258, state: "Selangor" },
  serendah: { lat: 3.3647, lng: 101.6044, state: "Selangor" },
  gombak: { lat: 3.2319, lng: 101.7242, state: "Selangor" },
  bentong: { lat: 3.5225, lng: 101.9086, state: "Pahang" },
  temerloh: { lat: 3.4492, lng: 102.4172, state: "Pahang" },
  maran: { lat: 3.5861, lng: 102.7731, state: "Pahang" },
  "paya-besar": { lat: 3.7764, lng: 103.2561, state: "Pahang" },
  kotasas: { lat: 3.833, lng: 103.284, state: "Pahang" },
  kuantan: { lat: 3.8077, lng: 103.326, state: "Pahang" },
  cherating: { lat: 4.1267, lng: 103.3939, state: "Pahang" },
  chukai: { lat: 4.2447, lng: 103.4192, state: "Terengganu" },
  kemasik: { lat: 4.4267, lng: 103.4514, state: "Terengganu" },
  dungun: { lat: 4.756, lng: 103.424, state: "Terengganu" },
  "kuala-terengganu": { lat: 5.3302, lng: 103.1408, state: "Terengganu" },
  "bandar-permaisuri": { lat: 5.5167, lng: 102.75, state: "Terengganu" },
  jerteh: { lat: 5.7426, lng: 102.4897, state: "Terengganu" },
  "pasir-puteh": { lat: 5.8333, lng: 102.4, state: "Kelantan" },
  "kota-bharu": { lat: 6.1254, lng: 102.2381, state: "Kelantan" },
};

const STATION_CODE: Record<string, string> = {
  "port-klang": "PORT_KLANG",
  kapar: "KAPAR",
  "puncak-alam": "PUNCAK_ALAM",
  serendah: "SERENDAH",
  gombak: "GOMBAK",
  bentong: "BENTONG",
  temerloh: "TEMERLOH",
  maran: "MARAN",
  "paya-besar": "PAYA_BESAR",
  kotasas: "KOTASAS",
  kuantan: "KUANTAN",
  cherating: "CHERATING",
  chukai: "CHUKAI",
  kemasik: "KEMASIK",
  dungun: "DUNGUN",
  "kuala-terengganu": "KUALA_TERENGGANU",
  "bandar-permaisuri": "BANDAR_PERMAISURI",
  jerteh: "JERTEH",
  "pasir-puteh": "PASIR_PUTEH",
  "kota-bharu": "KOTA_BHARU",
};

const CODE_TO_SLUG: Record<string, string> = Object.fromEntries(
  Object.entries(STATION_CODE).map(([slug, code]) => [code, slug]),
);
// Aliases for app station codes that don't 1:1 match directory slugs.
CODE_TO_SLUG["TUNJONG"] = "kota-bharu";

function toKind(cat: DirectoryCategory): DirectoryListingKind {
  if (cat === "food") return "FOOD";
  if (cat === "stay" || cat === "glamping") return "STAY";
  return "TRAVEL";
}

function toMapKind(cat: DirectoryCategory): PlaceProps["kind"] {
  if (cat === "stay" || cat === "glamping") return "HOMESTAY";
  if (cat === "food") return "MERCHANT";
  return "OPPORTUNITY";
}

function parseHargaMyr(snippet: string, category: DirectoryCategory): number | null {
  if (category !== "stay" && category !== "glamping") return null;
  // "Dari approximately RM170 / malam" / "RM120–RM180 / malam" / "Dari ~RM99 / malam"
  const m = snippet.replace(/,/g, "").match(/RM\s*(\d+(?:\.\d+)?)/i);
  return m ? Number(m[1]) : null;
}

function stateLabel(state: string): string {
  return state ? state.charAt(0).toUpperCase() + state.slice(1) : "";
}

export function stationCoord(slug: string) {
  return STATION_COORDS[slug] ?? null;
}

export function stationCode(slug: string): string | null {
  return STATION_CODE[slug] ?? null;
}

export function stationSlugDariCode(code: string): string | null {
  const norm = code.trim().toUpperCase();
  return CODE_TO_SLUG[norm] ?? null;
}

export function directoryPlaceKeListing(p: DirectoryPlace): ListingDTO {
  const kind = toKind(p.category);
  const priceMyr = parseHargaMyr(p.snippet, p.category);
  return {
    id: `dir-${p.slug}`,
    kind,
    title: p.name,
    subtitle: `${p.stationName}${p.snippet ? ` · ${p.snippet}` : ""}`,
    priceMyr,
    unit: priceMyr != null ? "malam" : null,
    state: stateLabel(p.state),
    stationCode: stationCode(p.stationSlug),
    verified: false,
    lastVerifiedAt: null,
    createdAt: "2026-12-24T00:00:00.000Z",
    href: p.sourceUrl,
    imageUrl: p.imageUrl,
  };
}

export function directoryPlaceKeFeature(p: DirectoryPlace): PlaceCollection["features"][number] | null {
  const base = stationCoord(p.stationSlug);
  if (!base) return null;
  // Deterministic small offset so markers don't stack exactly on station.
  const hash = Array.from(p.slug).reduce((a, c) => a + c.charCodeAt(0), 0);
  const angle = (hash % 360) * (Math.PI / 180);
  const r = 0.008 + ((hash % 20) / 1000); // ~0.8-1km
  const lat = base.lat + Math.cos(angle) * r;
  const lng = base.lng + Math.sin(angle) * r;
  return {
    type: "Feature",
    geometry: { type: "Point", coordinates: [lng, lat] },
    properties: {
      id: `dir-${p.slug}`,
      kind: toMapKind(p.category),
      name: p.name,
      state: stateLabel(p.state),
      verified: false,
      lastVerifiedAt: null,
      priceMyr: parseHargaMyr(p.snippet, p.category),
      href: p.sourceUrl,
    },
  };
}

function matchesCategory(p: DirectoryPlace, category?: DirectoryCategory | "all" | "stay_all") {
  if (!category || category === "all") return true;
  if (category === "stay_all") return p.category === "stay" || p.category === "glamping";
  return p.category === category;
}

export function getDirectoryListings(opts?: {
  category?: DirectoryCategory | "all" | "stay_all";
  stationSlug?: string;
  limit?: number;
}): ListingDTO[] {
  let items = ECRL_DIRECTORY.filter((p) => matchesCategory(p, opts?.category));
  if (opts?.stationSlug) items = items.filter((p) => p.stationSlug === opts.stationSlug);
  const mapped = items.map(directoryPlaceKeListing);
  return typeof opts?.limit === "number" ? mapped.slice(0, opts.limit) : mapped;
}

export function getDirectoryGeoJSON(opts?: { category?: DirectoryCategory | "all" | "stay_all"; stationSlug?: string; limit?: number }): PlaceCollection {
  let items = ECRL_DIRECTORY.filter((p) => matchesCategory(p, opts?.category));
  if (opts?.stationSlug) items = items.filter((p) => p.stationSlug === opts.stationSlug);
  if (typeof opts?.limit === "number") items = items.slice(0, opts.limit);
  const features = items.map(directoryPlaceKeFeature).filter((f): f is NonNullable<typeof f> => f != null);
  return { type: "FeatureCollection", features };
}

export function getDirectoryFeed(limit = 60): Feed {
  const items = getDirectoryListings({ limit });
  return {
    items,
    total: ECRL_DIRECTORY.length,
    kind: "ALL",
    geojson: getDirectoryGeoJSON(),
  };
}

export function getDirectoryStays(): ListingDTO[] {
  return getDirectoryListings({ category: "stay" });
}

export function getDirectoryPlacesByStation(stationSlug: string, limit = 12): DirectoryPlace[] {
  return ECRL_DIRECTORY.filter((p) => p.stationSlug === stationSlug).slice(0, limit);
}
