import { NextRequest, NextResponse } from "next/server";
import { prisma } from "../../../../prisma";

export const runtime = "nodejs";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const request = await prisma.rideRequest.findUnique({ where: { id }, include: { trip: { include: { driver: true } } } });
  if (!request) return NextResponse.json({ error: "not found" }, { status: 404 });
  return NextResponse.json(request);
}
