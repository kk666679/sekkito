import { NextRequest, NextResponse } from "next/server";
import { prisma } from "../../../prisma";
import { z } from "zod";

export const runtime = "nodejs";

const Body = z.object({
  productId: z.string(),
  variantId: z.string().optional().nullable(),
  qty: z.number().int().min(1).max(99).default(1),
});

async function ensureUser() {
  return prisma.user.upsert({
    where: { phone: "+60100000001" },
    update: {},
    create: { phone: "+60100000001", name: "Demo Buyer", roles: ["BUYER"], wallet: { create: { balance: 100000 } }, cart: { create: {} } },
  });
}

export async function POST(req: NextRequest) {
  const parsed = Body.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  const user = await ensureUser();
  const cart = await prisma.cart.upsert({ where: { userId: user.id }, update: {}, create: { userId: user.id } });

  const product = await prisma.product.findUnique({ where: { id: parsed.data.productId }, include: { merchant: true } });
  if (!product || product.status !== "PUBLISHED") return NextResponse.json({ error: "product unavailable" }, { status: 404 });

  const variant = parsed.data.variantId ? await prisma.productVariant.findUnique({ where: { id: parsed.data.variantId } }) : null;
  if (parsed.data.variantId && !variant) return NextResponse.json({ error: "variant not found" }, { status: 404 });

    const existing = await prisma.cartItem.findFirst({
    where: { cartId: cart.id, productId: product.id, variantId: variant?.id ?? null },
  });
  if (existing) {
    await prisma.cartItem.update({ where: { id: existing.id }, data: { qty: { increment: parsed.data.qty }, addedPrice: variant?.price ?? product.basePrice } });
  } else {
    await prisma.cartItem.create({
      data: { cartId: cart.id, productId: product.id, variantId: variant?.id ?? null, merchantId: product.merchantId, qty: parsed.data.qty, addedPrice: variant?.price ?? product.basePrice },
    });
  }
  await prisma.cart.update({ where: { id: cart.id }, data: { updatedAt: new Date() } });
  return NextResponse.json({ ok: true });
}

export async function PATCH(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const { itemId, qty } = body as { itemId?: string; qty?: number };
  if (!itemId || typeof qty !== "number") return NextResponse.json({ error: "invalid" }, { status: 400 });
  if (qty <= 0) {
    await prisma.cartItem.delete({ where: { id: itemId } }).catch(() => null);
    return NextResponse.json({ ok: true, removed: true });
  }
  await prisma.cartItem.update({ where: { id: itemId }, data: { qty: Math.min(99, Math.floor(qty)) } }).catch(() => null);
  return NextResponse.json({ ok: true });
}
