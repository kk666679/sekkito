import { NextRequest, NextResponse } from "next/server";
import { prisma } from "../../prisma";

export const runtime = "nodejs";

const DEMO_USER = "demo-buyer";

async function ensureUser() {
  return prisma.user.upsert({
    where: { phone: "+60100000001" },
    update: {},
    create: { phone: "+60100000001", name: "Demo Buyer", roles: ["BUYER"], wallet: { create: { balance: 100000 } }, cart: { create: {} } },
    include: { cart: true },
  });
}

export async function GET() {
  const user = await ensureUser();
  const cart = await prisma.cart.findUnique({
    where: { userId: user.id },
    include: { items: { include: { product: { include: { merchant: true } }, variant: true }, orderBy: { createdAt: "asc" } } },
  });
  const items = (cart?.items ?? []).map((i) => ({
    id: i.id,
    productId: i.productId,
    variantId: i.variantId,
    merchantId: i.merchantId,
    merchantName: i.product.merchant.name,
    name: i.variant ? `${i.product.name} (${i.variant.name})` : i.product.name,
    qty: i.qty,
    priceMyr: (i.variant?.price ?? i.product.basePrice) / 100,
    imageUrl: i.product.imageUrl,
  }));
  return NextResponse.json({ items, updatedAt: cart?.updatedAt ?? null });
}

export async function DELETE() {
  const user = await ensureUser();
  const cart = await prisma.cart.findUnique({ where: { userId: user.id } });
  if (cart) await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });
  return NextResponse.json({ ok: true });
}
