import { NextRequest, NextResponse } from "next/server";
import { prisma } from "../../../../prisma";

export const runtime = "nodejs";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const trip = await prisma.trip.findUnique({ where: { id }, include: { request: true, driver: true } });
  if (!trip) return NextResponse.json({ error: "not found" }, { status: 404 });
  return NextResponse.json(trip);
}
