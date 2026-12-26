import { NextRequest, NextResponse } from "next/server";
import { prisma } from "../../../../prisma";

export const runtime = "nodejs";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const r = await prisma.bookingListing.findUnique({ where: { id }, include: { pricingRules: true, cancellationPolicy: true, images: true } });
  if (!r) return NextResponse.json({ error: "not found" }, { status: 404 });
  return NextResponse.json({ ...r, lastVerifiedAt: r.lastVerifiedAt?.toISOString() ?? null, createdAt: r.createdAt.toISOString() });
}
