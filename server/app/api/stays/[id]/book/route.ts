import { NextRequest, NextResponse } from "next/server";
import { prisma } from "../../../../../prisma";
import { z } from "zod";

export const runtime = "nodejs";

const Body = z.object({
  guestName: z.string().min(2),
  guestPhone: z.string().min(6),
  checkIn: z.string(),
  checkOut: z.string(),
  guests: z.number().int().min(1).max(20).default(2),
  specialReq: z.string().optional(),
  idempotencyKey: z.string().optional(),
});

async function ensureUser(phone: string, name: string) {
  return prisma.user.upsert({
    where: { phone },
    update: { name },
    create: { phone, name, roles: ["BUYER"], wallet: { create: { balance: 100000 } } },
  });
}

function nightsBetween(a: Date, b: Date) { return Math.round((b.getTime() - a.getTime()) / 86400000); }

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const parsed = Body.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const checkIn = new Date(parsed.data.checkIn);
  const checkOut = new Date(parsed.data.checkOut);
  const nights = nightsBetween(checkIn, checkOut);
  if (!(nights > 0)) return NextResponse.json({ error: "invalid dates" }, { status: 422 });

  const listing = await prisma.bookingListing.findUnique({ where: { id }, include: { pricingRules: true, blockedDates: true } });
  if (!listing) return NextResponse.json({ error: "not found" }, { status: 404 });
  if (parsed.data.guests > listing.maxGuests) return NextResponse.json({ error: "max guests exceeded" }, { status: 422 });
  if (nights < listing.minNights) return NextResponse.json({ error: "min nights not met" }, { status: 422 });

  const blocked = listing.blockedDates.some((b) => checkIn < b.endDate && checkOut > b.startDate);
  if (blocked) return NextResponse.json({ error: "dates blocked" }, { status: 409 });
  const conflict = await prisma.booking.findFirst({ where: { listingId: id, status: { in: ["PENDING_PAYMENT", "CONFIRMED", "PENDING_APPROVAL"] }, checkIn: { lt: checkOut }, checkOut: { gt: checkIn } } });
  if (conflict) return NextResponse.json({ error: "dates unavailable" }, { status: 409 });

  const guest = await ensureUser(parsed.data.guestPhone, parsed.data.guestName);
  let subtotal = 0;
  for (let i = 0; i < nights; i++) {
    const d = new Date(checkIn); d.setDate(d.getDate() + i);
    let price = listing.basePricePerNight;
    const day = d.getDay();
    const weekend = listing.pricingRules.find((r) => r.kind === "weekend");
    if (weekend?.multiplier && (day === 5 || day === 6)) price = Math.round(price * weekend.multiplier);
    subtotal += price;
  }
  const serviceFee = Math.round(subtotal * 0.05);
  const total = subtotal + listing.cleaningFee + serviceFee;
  const code = Math.random().toString(36).slice(2, 8).toUpperCase();

  const booking = await prisma.booking.create({
    data: {
      listingId: id, guestId: guest.id, checkIn, checkOut, nights, guests: parsed.data.guests,
      subtotal, cleaningFee: listing.cleaningFee, serviceFee, total,
      status: listing.instantBook ? "CONFIRMED" : "PENDING_APPROVAL",
      guestName: parsed.data.guestName, guestPhone: parsed.data.guestPhone,
      specialReq: parsed.data.specialReq, code, confirmedAt: listing.instantBook ? new Date() : null,
    },
  });
  return NextResponse.json(booking, { status: 201 });
}
