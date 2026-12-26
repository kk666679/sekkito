import { NextRequest, NextResponse } from "next/server";
import { prisma } from "../../../prisma";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  if (req.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const now = new Date();
  const in14 = new Date(now.getTime() + 14 * 864e5);

  const [closing, closed] = await Promise.all([
    prisma.opportunity.updateMany({
      where: { status: "OPEN", deadline: { lte: in14, gt: now } },
      data: { status: "CLOSING_SOON" },
    }),
    prisma.opportunity.updateMany({
      where: { status: { in: ["OPEN", "CLOSING_SOON"] }, deadline: { lte: now } },
      data: { status: "CLOSED" },
    }),
  ]);
  return NextResponse.json({ closing: closing.count, closed: closed.count });
}
