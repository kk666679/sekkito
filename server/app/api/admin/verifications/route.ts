import { NextRequest, NextResponse } from "next/server";
import { prisma } from "../../../prisma";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  if (req.headers.get("authorization") !== `Bearer ${process.env.ADMIN_TOKEN}`) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const staleCutoff = new Date(Date.now() - 30 * 864e5);
  const [opps, merchants, listings, drivers] = await Promise.all([
    prisma.opportunity.findMany({ where: { status: { not: "CLOSED" } }, orderBy: [{ lastVerifiedAt: "asc" }, { deadline: "asc" }], include: { station: true } }),
    prisma.merchant.findMany({ orderBy: [{ lastVerifiedAt: "asc" }] }),
    prisma.bookingListing.findMany({ orderBy: [{ lastVerifiedAt: "asc" }] }),
    prisma.driver.findMany({ orderBy: [{ lastSeenAt: "asc" }] }),
  ]);
  const stale = (d: Date | null) => !d || d < staleCutoff;
  return NextResponse.json({
    opportunities: opps.map((o) => ({ id: o.id, title: o.title, lastVerifiedAt: o.lastVerifiedAt, stale: stale(o.lastVerifiedAt), state: o.station?.state })),
    merchants: merchants.map((m) => ({ id: m.id, name: m.name, lastVerifiedAt: m.lastVerifiedAt, stale: stale(m.lastVerifiedAt), state: m.state })),
    homestays: listings.map((h) => ({ id: h.id, name: h.name, lastVerifiedAt: h.lastVerifiedAt, stale: stale(h.lastVerifiedAt), state: h.state })),
    drivers: drivers.map((d) => ({ id: d.id, name: `${d.vehicleMake} ${d.vehicleModel} (${d.vehiclePlate})`, lastVerifiedAt: d.lastSeenAt, stale: stale(d.lastSeenAt), state: d.status })),
  });
}
