import { NextResponse } from "next/server";
import { prisma } from "../../prisma";

export const runtime = "nodejs";

export async function GET() {
  // demo: show all orders (real: filter by session user)
  const orders = await prisma.order.findMany({
    orderBy: { createdAt: "desc" },
    take: 50,
    include: { items: true, merchant: { select: { name: true } } },
  });
  return NextResponse.json(orders.map((o) => ({
    id: o.id,
    merchantId: o.merchantId,
    merchantName: o.merchant.name,
    status: o.status,
    subtotal: o.subtotal,
    shippingFee: o.shippingFee,
    discount: o.discount,
    total: o.total,
    trackingNo: o.trackingNo,
    createdAt: o.createdAt.toISOString(),
    items: o.items.map((i) => ({ productId: i.productId, name: i.name, qty: i.qty, price: i.price })),
  })));
}
