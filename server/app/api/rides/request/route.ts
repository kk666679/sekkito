import { NextRequest, NextResponse } from "next/server";
import { prisma } from "../../../prisma";
import { z } from "zod";
import { estimateFare, haversineKm, VehicleClass } from "../../../lib/fare";

export const runtime = "nodejs";

const Body = z.object({
  pickup: z.object({ lat: z.number(), lng: z.number(), address: z.string().min(2) }),
  dropoff: z.object({ lat: z.number(), lng: z.number(), address: z.string().min(2) }),
  vehicleClass: z.enum(["STANDARD", "XL", "PREMIUM"]).default("STANDARD"),
});

async function ensureUser() {
  return prisma.user.upsert({
    where: { phone: "+60100000001" },
    update: {},
    create: { phone: "+60100000001", name: "Demo Buyer", roles: ["BUYER"], wallet: { create: { balance: 100000 } } },
  });
}

export async function POST(req: NextRequest) {
  const parsed = Body.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  const user = await ensureUser();
  const { pickup, dropoff, vehicleClass } = parsed.data;
  const distanceKm = haversineKm(pickup.lat, pickup.lng, dropoff.lat, dropoff.lng);
  const estimatedFare = estimateFare(distanceKm, vehicleClass as VehicleClass);

  const request = await prisma.rideRequest.create({
    data: {
      riderId: user.id,
      pickupLat: pickup.lat, pickupLng: pickup.lng, pickupAddress: pickup.address,
      dropoffLat: dropoff.lat, dropoffLng: dropoff.lng, dropoffAddress: dropoff.address,
      distanceKm, estimatedFare, vehicleClass, status: "SEARCHING",
    },
  });

  // Simple synchronous matching for prototype: nearest AVAILABLE driver
  const drivers = await prisma.driver.findMany({ where: { status: "AVAILABLE", verified: true } });
  let best: { id: string; dist: number } | null = null;
  for (const d of drivers) {
    if (d.lat == null || d.lng == null) continue;
    const dist = haversineKm(pickup.lat, pickup.lng, d.lat, d.lng);
    if (dist > 25) continue;
    if (!best || dist < best.dist) best = { id: d.id, dist };
  }

  if (best) {
    const offer = await prisma.dispatchOffer.create({
      data: { requestId: request.id, driverId: best.id, expiresAt: new Date(Date.now() + 12000), response: "ACCEPTED" },
    });
    await prisma.$transaction([
      prisma.rideRequest.update({ where: { id: request.id }, data: { status: "MATCHED" } }),
      prisma.driver.update({ where: { id: best.id }, data: { status: "ON_TRIP" } }),
      prisma.trip.create({ data: { requestId: request.id, driverId: best.id, riderId: user.id, status: "DRIVER_ARRIVING" } }),
    ]);
    const trip = await prisma.trip.findUnique({ where: { requestId: request.id }, include: { driver: true, request: true } });
    return NextResponse.json({ requestId: request.id, estimatedFare, status: "MATCHED", trip }, { status: 201 });
  }

  return NextResponse.json({ requestId: request.id, estimatedFare, status: "SEARCHING", trip: null }, { status: 201 });
}
