import { NextRequest, NextResponse } from "next/server";
import { prisma } from "../../../../../prisma";

export const runtime = "nodejs";

export async function POST(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const booking = await prisma.booking.findUnique({ where: { id }, include: { listing: { include: { cancellationPolicy: true } } } });
  if (!booking) return NextResponse.json({ error: "not found" }, { status: 404 });
  if (["CANCELLED", "COMPLETED", "REJECTED"].includes(booking.status)) return NextResponse.json({ error: "cannot cancel" }, { status: 422 });

  const policy = booking.listing.cancellationPolicy;
  const daysUntil = Math.floor((booking.checkIn.getTime() - Date.now()) / 86400000);
  let refund = 0;
  if (policy) {
    if (daysUntil >= policy.freeUntilDays) refund = booking.total;
    else if (daysUntil >= policy.partialUntilDays) refund = Math.round(booking.total * (policy.partialPct / 100));
  } else {
    refund = daysUntil >= 2 ? booking.total : 0;
  }

  await prisma.$transaction(async (tx) => {
    await tx.booking.update({ where: { id }, data: { status: "CANCELLED", cancelledAt: new Date() } });
    if (refund > 0) {
      const wallet = await tx.wallet.upsert({ where: { userId: booking.guestId }, create: { userId: booking.guestId, balance: refund }, update: { balance: { increment: refund } } });
      await tx.ledgerEntry.create({ data: { walletId: wallet.id, amount: refund, kind: "booking_refund", refId: id, refType: "booking", balanceAfter: wallet.balance } });
    }
  });

  return NextResponse.json({ ok: true, refund });
}
