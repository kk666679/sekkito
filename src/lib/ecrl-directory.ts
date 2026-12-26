import directoryData from "@/data/ecrl-directory.json";

export type DirectoryCategory = "food" | "stay" | "travel" | "glamping";

export type DirectoryPlace = {
  name: string;
  slug: string;
  category: DirectoryCategory;
  stationSlug: string;
  stationName: string;
  state: string;
  type: string;
  distanceKm: number | null;
  hiddenGem: boolean;
  description: string;
  snippet: string;
  imageUrl: string | null;
  sourceUrl: string;
};

export type EcrlDirectory = {
  source: string;
  scrapedAt: string;
  count: number;
  items: DirectoryPlace[];
};

const data = directoryData as EcrlDirectory;

export const ECRL_DIRECTORY: DirectoryPlace[] = data.items;
export const ECRL_DIRECTORY_META = {
  source: data.source,
  scrapedAt: data.scrapedAt,
  count: data.count,
};

export const DIRECTORY_STATIONS = Array.from(
  new Map(ECRL_DIRECTORY.map((p) => [p.stationSlug, { slug: p.stationSlug, name: p.stationName, state: p.state }])).values(),
);

export const DIRECTORY_CATEGORIES: { key: "all" | DirectoryCategory; label: string }[] = [
  { key: "all", label: "All" },
  { key: "food", label: "Food" },
  { key: "stay", label: "Stay" },
  { key: "travel", label: "Travel" },
  { key: "glamping", label: "Glamping" },
];

export function stationLabel(slug: string): string {
  return DIRECTORY_STATIONS.find((s) => s.slug === slug)?.name ?? slug;
}
