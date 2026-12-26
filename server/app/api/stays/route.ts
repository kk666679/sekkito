import { NextRequest, NextResponse } from "next/server";
import { prisma } from "../../prisma";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const state = sp.get("state");
  const q = sp.get("q")?.toLowerCase();
  const rows = await prisma.bookingListing.findMany({
    where: { verified: true, ...(state ? { state } : {}) },
    orderBy: { createdAt: "desc" },
    take: 100,
  });
  const filtered = rows.filter((r) => !q || r.name.toLowerCase().includes(q) || r.city.toLowerCase().includes(q) || r.description.toLowerCase().includes(q));
  return NextResponse.json(filtered.map((r) => ({
    id: r.id, name: r.name, description: r.description, state: r.state, city: r.city,
    lat: r.lat, lng: r.lng, basePricePerNight: r.basePricePerNight, cleaningFee: r.cleaningFee,
    maxGuests: r.maxGuests, minNights: r.minNights, instantBook: r.instantBook,
    verified: r.verified, lastVerifiedAt: r.lastVerifiedAt?.toISOString() ?? null,
    imageUrl: r.imageUrl, nearStation: r.nearStation,
  })));
}
