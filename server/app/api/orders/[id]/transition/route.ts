import { NextRequest, NextResponse } from "next/server";
import { prisma } from "../../../../../prisma";
import { creditWallet } from "../../../../../lib/wallet";

export const runtime = "nodejs";

const SELLER_ALLOWED: Record<string, string[]> = {
  PAID: ["PACKED", "CANCELLED"],
  PACKED: ["SHIPPED"],
  SHIPPED: ["DELIVERED"],
};

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json().catch(() => ({}));
  const to = String(body.to ?? "");
  const trackingNo = body.trackingNo ? String(body.trackingNo) : undefined;

  const order = await prisma.order.findUnique({ where: { id }, include: { merchant: true } });
  if (!order) return NextResponse.json({ error: "not found" }, { status: 404 });
  const allowed = SELLER_ALLOWED[order.status] ?? [];
  if (!allowed.includes(to)) return NextResponse.json({ error: `cannot go ${order.status} → ${to}` }, { status: 422 });

  await prisma.$transaction(async (tx) => {
    await tx.order.update({ where: { id }, data: { status: to as any, ...(trackingNo ? { trackingNo } : {}), ...(to === "DELIVERED" ? { deliveredAt: new Date() } : {}) } });

    if (to === "DELIVERED") {
      const payout = await tx.payout.findFirst({ where: { orderId: order.id, status: "PENDING" } });
      if (payout) {
        await tx.payout.update({ where: { id: payout.id }, data: { status: "PAID", paidAt: new Date() } });
        const net = Math.floor(payout.amount * 0.95); // 5% platform fee
        if (order.merchant.ownerUserId) {
          const wallet = await tx.wallet.upsert({
            where: { userId: order.merchant.ownerUserId },
            create: { userId: order.merchant.ownerUserId, balance: net },
            update: { balance: { increment: net } },
          });
          await tx.ledgerEntry.create({ data: { walletId: wallet.id, amount: net, kind: "ecom_payout", refId: order.id, refType: "order", balanceAfter: wallet.balance } });
        }
      }
    }

    if (to === "CANCELLED" && order.status === "PAID") {
      // refund buyer (demo: credit first buyer wallet)
      const session = await tx.checkoutSession.findUnique({ where: { id: order.checkoutSessionId } });
      if (session) {
        const wallet = await tx.wallet.upsert({ where: { userId: session.userId }, create: { userId: session.userId, balance: order.total }, update: { balance: { increment: order.total } } });
        await tx.ledgerEntry.create({ data: { walletId: wallet.id, amount: order.total, kind: "ecom_refund", refId: order.id, refType: "order", balanceAfter: wallet.balance } });
        await tx.payout.updateMany({ where: { orderId: order.id, status: "PENDING" }, data: { status: "FAILED" } });
      }
    }
  });

  return NextResponse.json({ ok: true });
}
