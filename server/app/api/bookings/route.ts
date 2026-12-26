import { NextRequest, NextResponse } from "next/server";
import { prisma } from "../../prisma";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const phone = req.nextUrl.searchParams.get("phone");
  const where = phone ? { guestPhone: phone } : {};
  const rows = await prisma.booking.findMany({ where, orderBy: { createdAt: "desc" }, take: 50, include: { listing: { select: { name: true, state: true, city: true } } } });
  return NextResponse.json(rows.map((b) => ({
    id: b.id, listingId: b.listingId, listingName: b.listing.name, city: b.listing.city, state: b.listing.state,
    checkIn: b.checkIn.toISOString(), checkOut: b.checkOut.toISOString(), nights: b.nights, guests: b.guests,
    subtotal: b.subtotal, cleaningFee: b.cleaningFee, serviceFee: b.serviceFee, total: b.total,
    status: b.status, code: b.code, createdAt: b.createdAt.toISOString(),
  })));
}
