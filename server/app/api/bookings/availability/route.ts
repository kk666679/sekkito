import { NextRequest, NextResponse } from "next/server";
import { prisma } from "../../../prisma";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const listingId = sp.get("listingId");
  const fromStr = sp.get("from");
  const toStr = sp.get("to");
  if (!listingId || !fromStr || !toStr) return NextResponse.json({ error: "listingId, from, to required" }, { status: 400 });
  const from = new Date(fromStr); const to = new Date(toStr);
  if (isNaN(from.getTime()) || isNaN(to.getTime()) || to <= from) return NextResponse.json({ error: "invalid range" }, { status: 400 });

  const [blocked, bookings, listing] = await Promise.all([
    prisma.blockedDate.findMany({ where: { listingId, startDate: { lte: to }, endDate: { gte: from } } }),
    prisma.booking.findMany({ where: { listingId, status: { in: ["PENDING_PAYMENT", "CONFIRMED", "PENDING_APPROVAL"] }, checkIn: { lt: to }, checkOut: { gt: from } }, select: { checkIn: true, checkOut: true } }),
    prisma.bookingListing.findUnique({ where: { id: listingId }, include: { pricingRules: true } }),
  ]);
  if (!listing) return NextResponse.json({ error: "not found" }, { status: 404 });

  const unavailable = new Set<string>();
  const mark = (start: Date, end: Date) => {
    const cur = new Date(start);
    while (cur < end) { unavailable.add(cur.toISOString().slice(0, 10)); cur.setDate(cur.getDate() + 1); }
  };
  blocked.forEach((b) => mark(b.startDate, b.endDate));
  bookings.forEach((b) => mark(b.checkIn, b.checkOut));

  const nights: Array<{ date: string; available: boolean; price: number }> = [];
  const cur = new Date(from);
  while (cur < to) {
    const dateStr = cur.toISOString().slice(0, 10);
    let price = listing.basePricePerNight;
    const day = cur.getDay();
    const weekend = listing.pricingRules.find((r) => r.kind === "weekend");
    if (weekend?.multiplier && (day === 5 || day === 6)) price = Math.round(price * weekend.multiplier);
    nights.push({ date: dateStr, available: !unavailable.has(dateStr), price });
    cur.setDate(cur.getDate() + 1);
  }
  return NextResponse.json({ listingId, nights });
}
