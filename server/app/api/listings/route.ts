import { NextRequest, NextResponse } from "next/server";
import { prisma } from "../../../prisma";

export const runtime = "nodejs";

export type ListingDTO = {
  id: string;
  kind: "RIDE" | "STAY" | "PRODUCT" | "OPPORTUNITY";
  title: string;
  subtitle: string;
  priceMyr: number | null;
  unit: string | null;
  state: string;
  stationCode: string | null;
  verified: boolean;
  lastVerifiedAt: string | null;
  createdAt: string;
  href: string;
};

function toPlaceCollection(rows: Array<{ id: string; kind: string; title: string; state: string; lat: number; lng: number; verified: boolean; lastVerifiedAt: string | null; priceMyr: number | null; href: string }>) {
  return {
    type: "FeatureCollection" as const,
    features: rows.map((r) => ({
      type: "Feature" as const,
      geometry: { type: "Point" as const, coordinates: [r.lng, r.lat] },
      properties: { id: r.id, kind: r.kind, name: r.title, state: r.state, verified: r.verified, lastVerifiedAt: r.lastVerifiedAt, priceMyr: r.priceMyr, href: r.href },
    })),
  };
}

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const kind = sp.get("kind") ?? "ALL";
  const state = sp.get("state");
  const q = sp.get("q")?.toLowerCase();
  const limit = Math.min(Number(sp.get("limit") ?? 40), 100);

  const [opportunities, products, stays, drivers, stations] = await Promise.all([
    kind === "ALL" || kind === "OPPORTUNITY"
      ? prisma.opportunity.findMany({ where: { status: { not: "CLOSED" } }, orderBy: [{ deadline: "asc" }], take: limit, include: { station: true } })
      : [],
    kind === "ALL" || kind === "PRODUCT"
      ? prisma.product.findMany({
          where: { status: "PUBLISHED" },
          take: limit,
          include: {
            merchant: true,
            variants: { orderBy: { order: "asc" } },
            images: { orderBy: { order: "asc" }, take: 1 },
          },
          orderBy: { createdAt: "desc" },
        })
      : [],
    kind === "ALL" || kind === "STAY"
      ? prisma.bookingListing.findMany({ where: { verified: true }, take: limit, orderBy: { createdAt: "desc" } })
      : [],
    kind === "ALL" || kind === "RIDE"
      ? prisma.driver.findMany({ where: { status: "AVAILABLE", verified: true }, take: limit, orderBy: { lastSeenAt: "desc" } })
      : [],
    prisma.station.findMany({ take: 100 }),
  ]);

  const rows: ListingDTO[] = [
    ...opportunities.map((o) => ({
      id: o.id, kind: "OPPORTUNITY" as const, title: o.title, subtitle: o.provider,
      priceMyr: o.valueMyr ?? null, unit: o.valueMyr ? "value" : null,
      state: o.station?.state ?? "—", stationCode: o.station?.code ?? null,
      verified: o.lastVerifiedAt != null, lastVerifiedAt: o.lastVerifiedAt?.toISOString() ?? null,
      createdAt: o.createdAt.toISOString(), href: `/biz/detail/?id=${o.id}`,
    })),
    ...products.map((p) => {
      const first = p.variants[0];
      return {
        id: p.id,
        kind: "PRODUCT" as const,
        title: p.name,
        subtitle: p.merchant.name,
        priceMyr: Math.round((first?.price ?? p.basePrice) / 100),
        unit: "item",
        state: p.merchant.state,
        stationCode: null,
        verified: p.verified || p.merchant.verified,
        lastVerifiedAt: (p.lastVerifiedAt ?? p.merchant.lastVerifiedAt)?.toISOString() ?? null,
        createdAt: p.createdAt.toISOString(),
        href: `/local/?product=${p.id}`,
        slug: p.slug,
        imageUrl: p.images[0]?.url ?? p.imageUrl ?? null,
        comparePriceMyr: p.comparePrice != null ? Math.round(p.comparePrice / 100) : null,
        stock: first?.stock ?? p.stock,
        trackStock: p.trackStock,
      };
    }),
    ...stays.map((h) => ({
      id: h.id, kind: "STAY" as const, title: h.name, subtitle: h.nearStation ? `Dekat ${h.nearStation}` : h.city,
      priceMyr: Math.round(h.basePricePerNight / 100), unit: "night",
      state: h.state, stationCode: h.nearStation, verified: h.verified,
      lastVerifiedAt: h.lastVerifiedAt?.toISOString() ?? null, createdAt: h.createdAt.toISOString(),
      href: `/stay/detail/?id=${h.id}`,
    })),
    ...drivers.map((d) => ({
      id: d.id, kind: "RIDE" as const, title: `${d.vehicleMake} ${d.vehicleModel}`, subtitle: d.vehiclePlate,
      priceMyr: null, unit: "seat", state: "—", stationCode: null,
      verified: d.verified, lastVerifiedAt: d.lastSeenAt?.toISOString() ?? null,
      createdAt: d.createdAt.toISOString(), href: `/ride/?driver=${d.id}`,
    })),
  ];

  const filtered = rows
    .filter((r) => !state || r.state.toLowerCase() === state.toLowerCase())
    .filter((r) => !q || r.title.toLowerCase().includes(q) || r.subtitle.toLowerCase().includes(q))
    .slice(0, limit);

  const geoRows = [
    ...stations.filter((s) => s.lat != null && s.lng != null).map((s) => ({ id: s.id, kind: "STATION", title: s.name, state: s.state, lat: s.lat as number, lng: s.lng as number, verified: true, lastVerifiedAt: null, priceMyr: null, href: `/ecrl/detail/?code=${encodeURIComponent(s.code)}` })),
    ...opportunities.flatMap((opportunity) => {
      const station = opportunity.station;
      if (!station || station.lat == null || station.lng == null) return [];
      return [{
        id: opportunity.id,
        kind: "OPPORTUNITY",
        title: opportunity.title,
        state: station.state,
        lat: station.lat,
        lng: station.lng,
        verified: opportunity.lastVerifiedAt != null,
        lastVerifiedAt: opportunity.lastVerifiedAt?.toISOString() ?? null,
        priceMyr: opportunity.valueMyr ?? null,
        href: `/biz/detail/?id=${encodeURIComponent(opportunity.id)}`,
      }];
    }),
    ...products.filter((p) => p.merchant.lat != null && p.merchant.lng != null).map((p) => ({ id: p.id, kind: "PRODUCT", title: p.name, state: p.merchant.state, lat: p.merchant.lat as number, lng: p.merchant.lng as number, verified: p.verified || p.merchant.verified, lastVerifiedAt: (p.lastVerifiedAt ?? p.merchant.lastVerifiedAt)?.toISOString() ?? null, priceMyr: Math.round(p.basePrice / 100), href: `/local/?product=${p.id}` })),
    ...stays.filter((h) => h.lat != null && h.lng != null).map((h) => ({ id: h.id, kind: "HOMESTAY", title: h.name, state: h.state, lat: h.lat as number, lng: h.lng as number, verified: h.verified, lastVerifiedAt: h.lastVerifiedAt?.toISOString() ?? null, priceMyr: Math.round(h.basePricePerNight / 100), href: `/stay/detail/?id=${h.id}` })),
    ...drivers.filter((d) => d.lat != null && d.lng != null).map((d) => ({ id: d.id, kind: "DRIVER", title: `${d.vehicleMake} ${d.vehicleModel}`, state: "—", lat: d.lat as number, lng: d.lng as number, verified: d.verified, lastVerifiedAt: d.lastSeenAt?.toISOString() ?? null, priceMyr: null, href: `/ride/` })),
  ];

  return NextResponse.json({ items: filtered, total: filtered.length, kind, geojson: toPlaceCollection(geoRows) });
}
