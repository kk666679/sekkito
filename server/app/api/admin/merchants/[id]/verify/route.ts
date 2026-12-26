import { NextRequest, NextResponse } from "next/server";
import { prisma } from "../../../../../../prisma";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (req.headers.get("authorization") !== `Bearer ${process.env.ADMIN_TOKEN}`)
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const { id } = await params;
  return NextResponse.json(
    await prisma.merchant.update({ where: { id }, data: { lastVerifiedAt: new Date(), verified: true } }),
  );
}
