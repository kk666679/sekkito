import { NextRequest, NextResponse } from "next/server";
import { prisma } from "../../../prisma";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  if (req.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const cutoff = new Date(Date.now() - 30 * 864e5);
  const [staleOpps, staleMerchants, staleListings, staleDrivers, staleProducts] = await Promise.all([
    prisma.opportunity.count({ where: { status: { not: "CLOSED" }, OR: [{ lastVerifiedAt: null }, { lastVerifiedAt: { lt: cutoff } }] } }),
    prisma.merchant.count({ where: { OR: [{ lastVerifiedAt: null }, { lastVerifiedAt: { lt: cutoff } }] } }),
    prisma.bookingListing.count({ where: { OR: [{ lastVerifiedAt: null }, { lastVerifiedAt: { lt: cutoff } }] } }),
    prisma.driver.count({ where: { OR: [{ lastSeenAt: null }, { lastSeenAt: { lt: cutoff } }] } }),
    prisma.product.count({ where: { status: "PUBLISHED", OR: [{ lastVerifiedAt: null }, { lastVerifiedAt: { lt: cutoff } }] } }),
  ]);
  return NextResponse.json({ staleOpps, staleMerchants, staleListings, staleDrivers, staleProducts, cutoff });
}
