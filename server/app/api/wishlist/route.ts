import { NextRequest, NextResponse } from "next/server";
import { prisma } from "../../../prisma";
import { z } from "zod";

export const runtime = "nodejs";

const Body = z.object({ productId: z.string(), add: z.boolean() });

async function ensureUser() {
  return prisma.user.upsert({
    where: { phone: "+60100000001" },
    update: {},
    create: {
      phone: "+60100000001",
      name: "Demo Buyer",
      roles: ["BUYER"],
      wallet: { create: { balance: 100000 } },
      cart: { create: {} },
    },
  });
}

export async function POST(req: NextRequest) {
  const user = await ensureUser();
  const parsed = Body.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json({ error: "bad request" }, { status: 400 });
  }

  if (parsed.data.add) {
    await prisma.wishlist.upsert({
      where: {
        userId_productId: { userId: user.id, productId: parsed.data.productId },
      },
      create: { userId: user.id, productId: parsed.data.productId },
      update: {},
    });
  } else {
    await prisma.wishlist.deleteMany({
      where: { userId: user.id, productId: parsed.data.productId },
    });
  }
  return NextResponse.json({ ok: true });
}

export async function GET() {
  const user = await ensureUser();
  const items = await prisma.wishlist.findMany({
    where: { userId: user.id },
    select: { productId: true },
  });
  return NextResponse.json({ productIds: items.map((i) => i.productId) });
}
