import { NextRequest, NextResponse } from "next/server";
import { prisma } from "../../../prisma";

export const runtime = "nodejs";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const o = await prisma.order.findUnique({ where: { id }, include: { items: true, merchant: { select: { name: true } } } });
  if (!o) return NextResponse.json({ error: "not found" }, { status: 404 });
  return NextResponse.json({
    id: o.id, merchantId: o.merchantId, merchantName: o.merchant.name, status: o.status,
    subtotal: o.subtotal, shippingFee: o.shippingFee, discount: o.discount, total: o.total,
    trackingNo: o.trackingNo, createdAt: o.createdAt.toISOString(),
    items: o.items.map((i) => ({ productId: i.productId, name: i.name, qty: i.qty, price: i.price })),
  });
}
