import { NextRequest, NextResponse } from "next/server";
import { prisma } from "../../../../../../prisma";

export const runtime = "nodejs";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (req.headers.get("authorization") !== `Bearer ${process.env.ADMIN_TOKEN}`)
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const { id } = await params;
  return NextResponse.json(await prisma.driver.update({ where: { id }, data: { lastSeenAt: new Date(), verified: true } }));
}
