import { NextRequest, NextResponse } from "next/server";
import { prisma } from "../../../../../prisma";
import { estimateFare, VehicleClass } from "../../../../../lib/fare";

export const runtime = "nodejs";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json().catch(() => ({}));
  const distanceKm = Number(body.distanceKm ?? 0);
  const trip = await prisma.trip.findUnique({ where: { id }, include: { request: true, driver: true } });
  if (!trip) return NextResponse.json({ error: "not found" }, { status: 404 });
  if (trip.status === "COMPLETED") return NextResponse.json(trip);

  const actualFare = estimateFare(distanceKm || trip.request.distanceKm, (trip.request.vehicleClass as VehicleClass) || "STANDARD");

  await prisma.$transaction(async (tx) => {
    await tx.trip.update({ where: { id }, data: { status: "COMPLETED", completedAt: new Date(), actualFare, actualDistanceKm: distanceKm || trip.request.distanceKm } });
    await tx.driver.update({ where: { id: trip.driverId }, data: { status: "AVAILABLE" } });

    const riderWallet = await tx.wallet.upsert({ where: { userId: trip.riderId }, create: { userId: trip.riderId, balance: -actualFare }, update: { balance: { decrement: actualFare } } });
    await tx.ledgerEntry.create({ data: { walletId: riderWallet.id, amount: -actualFare, kind: "ride_fare", refId: id, refType: "trip", balanceAfter: riderWallet.balance } });

    const driverNet = Math.floor(actualFare * 0.8);
    const driverWallet = await tx.wallet.upsert({ where: { userId: trip.driver.userId }, create: { userId: trip.driver.userId, balance: driverNet }, update: { balance: { increment: driverNet } } });
    await tx.ledgerEntry.create({ data: { walletId: driverWallet.id, amount: driverNet, kind: "ride_payout", refId: id, refType: "trip", balanceAfter: driverWallet.balance } });
  });

  const updated = await prisma.trip.findUnique({ where: { id }, include: { request: true, driver: true } });
  return NextResponse.json(updated);
}
