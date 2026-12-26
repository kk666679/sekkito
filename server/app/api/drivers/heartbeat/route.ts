import { NextRequest, NextResponse } from "next/server";
import { prisma } from "../../../prisma";
import { z } from "zod";

export const runtime = "nodejs";

const Body = z.object({ driverId: z.string(), lat: z.number(), lng: z.number(), status: z.enum(["OFFLINE","AVAILABLE","ON_TRIP","BUSY"]).optional() });

export async function POST(req: NextRequest) {
  const parsed = Body.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  const d = await prisma.driver.update({ where: { id: parsed.data.driverId }, data: { lat: parsed.data.lat, lng: parsed.data.lng, lastSeenAt: new Date(), ...(parsed.data.status ? { status: parsed.data.status } : {}) } }).catch(() => null);
  if (!d) return NextResponse.json({ error: "not found" }, { status: 404 });
  return NextResponse.json({ ok: true });
}
