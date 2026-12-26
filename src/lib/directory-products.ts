import { ECRL_DIRECTORY, type DirectoryPlace, type DirectoryCategory } from "@/lib/ecrl-directory";

export type CatalogCategory = {
  key: string;
  label: string;
  kind: "directory" | "type";
  count: number;
};

export type CatalogProduct = {
  id: string;
  slug: string;
  name: string;
  description: string;
  category: DirectoryCategory;
  categoryLabel: string;
  type: string;
  typeLabel: string;
  stationName: string;
  stationSlug: string;
  state: string;
  priceMyr: number | null;
  priceLabel: string | null;
  imageUrl: string | null;
  sourceUrl: string;
  hiddenGem: boolean;
  snippet: string;
};

const CATEGORY_LABEL: Record<DirectoryCategory, string> = {
  food: "Makanan",
  stay: "Inap",
  travel: "Pelancongan",
  glamping: "Glamping",
};

const TYPE_LABEL: Record<string, string> = {
  rice: "Nasi",
  seafood: "Seafood",
  coffee: "Kopi & Kafe",
  grill: "Grill & Satay",
  hawker: "Gerai",
  noodles: "Mi",
  market: "Pasar",
  sweets: "Kuih & Manis",
  budget: "Bajet",
  hotel: "Hotel",
  homestay: "Homestay",
  resort: "Resort",
  chalet: "Chalet",
  retreat: "Retreat",
  beach: "Pantai",
  nature: "Alam",
  heritage: "Warisan",
  waterfall: "Air Terjun",
  shopping: "Beli-belah",
  river: "Sungai",
  play: "Keluarga",
  park: "Taman",
  viewpoint: "Pemandangan",
  mosque: "Masjid",
  temple: "Kekong",
  boat: "Jeti & Bot",
  lake: "Tasik",
  city: "Bandar",
  wildlife: "Hidupan Liar",
  island: "Pulau",
  "": "Lain-lain",
};

export function categoryLabel(cat: DirectoryCategory): string {
  return CATEGORY_LABEL[cat];
}

export function typeLabel(type: string): string {
  return TYPE_LABEL[type] ?? (type ? type.charAt(0).toUpperCase() + type.slice(1) : "Lain-lain");
}

function parseHargaMyr(snippet: string, category: DirectoryCategory): { priceMyr: number | null; priceLabel: string | null } {
  if (!snippet) return { priceMyr: null, priceLabel: null };
  const rm = snippet.replace(/,/g, "").match(/RM\s*(\d+(?:\.\d+)?)/i);
  if (rm) {
    const amount = Number(rm[1]);
    const perNight = /malam|malam/i.test(snippet);
    const perPerson = /person|pax|orang/i.test(snippet);
    const from = /from|dari|starting/i.test(snippet);
    return {
      priceMyr: amount,
      priceLabel: `${from ? "Dari " : ""}RM${amount % 1 === 0 ? amount.toFixed(0) : amount.toFixed(2)}${perNight ? " / malam" : perPerson ? " / pax" : ""}`,
    };
  }
  if (/free/i.test(snippet)) return { priceMyr: 0, priceLabel: "Free" };
  return { priceMyr: null, priceLabel: snippet };
}

export function toCatalogProduct(p: DirectoryPlace): CatalogProduct {
  const { priceMyr, priceLabel } = parseHargaMyr(p.snippet, p.category);
  return {
    id: `dir-${p.slug}`,
    slug: p.slug,
    name: p.name,
    description: p.description,
    category: p.category,
    categoryLabel: categoryLabel(p.category),
    type: p.type || "",
    typeLabel: typeLabel(p.type || ""),
    stationName: p.stationName,
    stationSlug: p.stationSlug,
    state: p.state,
    priceMyr,
    priceLabel,
    imageUrl: p.imageUrl,
    sourceUrl: p.sourceUrl,
    hiddenGem: p.hiddenGem,
    snippet: p.snippet,
  };
}

export const CATALOG_PRODUCTS: CatalogProduct[] = ECRL_DIRECTORY.map(toCatalogProduct);

export function getCatalogCategories(): CatalogCategory[] {
  const counts = new Map<string, number>();
  for (const p of CATALOG_PRODUCTS) counts.set(p.category, (counts.get(p.category) ?? 0) + 1);
  const cats: CatalogCategory[] = (["food", "stay", "travel", "glamping"] as DirectoryCategory[]).map((key) => ({
    key,
    label: CATEGORY_LABEL[key],
    kind: "directory" as const,
    count: counts.get(key) ?? 0,
  }));
  return cats;
}

export function getCatalogTypes(category?: DirectoryCategory | "all"): { key: string; label: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const p of CATALOG_PRODUCTS) {
    if (category && category !== "all" && p.category !== category) continue;
    const t = p.type || "";
    counts.set(t, (counts.get(t) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([key, count]) => ({ key, label: typeLabel(key), count }))
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
}

export function getCatalogProducts(opts?: {
  q?: string;
  category?: DirectoryCategory | "all";
  type?: string;
  station?: string;
  limit?: number;
}): CatalogProduct[] {
  const q = opts?.q?.trim().toLowerCase() ?? "";
  let items = CATALOG_PRODUCTS;
  if (opts?.category && opts.category !== "all") items = items.filter((p) => p.category === opts.category);
  if (opts?.type && opts.type !== "all") items = items.filter((p) => p.type === opts.type);
  if (opts?.station && opts.station !== "all") items = items.filter((p) => p.stationSlug === opts.station);
  if (q) {
    items = items.filter((p) => {
      const hay = `${p.name} ${p.description} ${p.stationName} ${p.state} ${p.typeLabel} ${p.categoryLabel} ${p.snippet}`.toLowerCase();
      return hay.includes(q);
    });
  }
  return typeof opts?.limit === "number" ? items.slice(0, opts.limit) : items;
}
