import { NextRequest, NextResponse } from "next/server";
import { prisma } from "../../prisma";
import { z } from "zod";
import { creditWallet, debitWallet } from "../../lib/wallet";
import { notify } from "../../lib/notify";

export const runtime = "nodejs";

const Body = z.object({
  buyerName: z.string().min(2),
  buyerPhone: z.string().min(6),
  address: z.object({ line1: z.string().min(3), city: z.string().min(2), state: z.string().min(2), postcode: z.string().min(4) }),
  promotionCode: z.string().optional(),
  idempotencyKey: z.string().min(6),
  payWithWallet: z.boolean().optional().default(true),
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

  const existing = await prisma.checkoutSession.findUnique({ where: { idempotencyKey: parsed.data.idempotencyKey }, include: { orders: true } });
  if (existing) return NextResponse.json({ sessionId: existing.id, orders: existing.orders.map((o) => ({ orderId: o.id, merchantId: o.merchantId, total: o.total })), grandTotal: existing.grandTotal, status: existing.status }, { status: 200 });

  const cart = await prisma.cart.findUnique({ where: { userId: user.id }, include: { items: { include: { product: { include: { merchant: true } }, variant: true } } } });
  if (!cart || cart.items.length === 0) return NextResponse.json({ error: "cart empty" }, { status: 422 });

  // group by merchant
  const byMerchant = new Map<string, typeof cart.items>();
  for (const item of cart.items) {
    const arr = byMerchant.get(item.merchantId) ?? [];
    arr.push(item);
    byMerchant.set(item.merchantId, arr);
  }

  try {
    const result = await prisma.$transaction(async (tx) => {
      const session = await tx.checkoutSession.create({
        data: {
          userId: user.id,
          idempotencyKey: parsed.data.idempotencyKey,
          address: parsed.data.address as any,
          buyerName: parsed.data.buyerName,
          buyerPhone: parsed.data.buyerPhone,
          status: "PENDING_PAYMENT",
        },
      });

      const orderResults: Array<{ orderId: string; merchantId: string; total: number }> = [];

      for (const [merchantId, items] of byMerchant) {
        const lines = items.map((i) => {
          const price = i.variant?.price ?? i.product.basePrice;
          const name = i.variant ? `${i.product.name} (${i.variant.name})` : i.product.name;
          if (i.product.trackStock && (i.variant ? i.variant.stock : i.product.stock) < i.qty) {
            throw new Error(`Stok tidak cukup: ${i.product.name}`);
          }
          return { productId: i.productId, variantId: i.variantId, name, qty: i.qty, price };
        });
        const subtotal = lines.reduce((s, l) => s + l.price * l.qty, 0);

        let discount = 0;
        if (parsed.data.promotionCode) {
          const promo = await tx.promotion.findFirst({ where: { code: parsed.data.promotionCode, merchantId, active: true, startAt: { lte: new Date() }, endAt: { gte: new Date() } } });
          if (promo && subtotal >= promo.minSpend && (!promo.usageLimit || promo.usedCount < promo.usageLimit)) {
            discount = promo.discountType === "percent" ? Math.floor(subtotal * promo.discountValue / 100) : promo.discountValue;
            if (promo.maxDiscount) discount = Math.min(discount, promo.maxDiscount);
            await tx.promotion.update({ where: { id: promo.id }, data: { usedCount: { increment: 1 } } });
          }
        }

        const shippingFee = 800; // flat RM8 prototype
        const total = Math.max(0, subtotal + shippingFee - discount);

        const order = await tx.order.create({
          data: {
            checkoutSessionId: session.id,
            merchantId,
            buyerName: parsed.data.buyerName,
            buyerPhone: parsed.data.buyerPhone,
            shippingAddr: parsed.data.address as any,
            subtotal, shippingFee, discount, total,
            status: "PENDING_PAYMENT",
            items: { create: lines.map((l) => ({ productId: l.productId, variantId: l.variantId, name: l.name, qty: l.qty, price: l.price })) },
          },
        });

        // reserve stock
        for (const l of lines) {
          if (l.variantId) await tx.productVariant.update({ where: { id: l.variantId }, data: { stock: { decrement: l.qty } } });
          else await tx.product.update({ where: { id: l.productId }, data: { stock: { decrement: l.qty } } });
        }

        await tx.payout.create({ data: { merchantId, orderId: order.id, amount: total, status: "PENDING" } });
        orderResults.push({ orderId: order.id, merchantId, total });
      }

      const grandTotal = orderResults.reduce((s, o) => s + o.total, 0);
      await tx.checkoutSession.update({ where: { id: session.id }, data: { grandTotal } });

      // simulate immediate payment via wallet for prototype
      if (parsed.data.payWithWallet) {
        const wallet = await tx.wallet.findUnique({ where: { userId: user.id } });
        if (!wallet || wallet.balance < grandTotal) throw new Error("Baki wallet tidak cukup");
        const updated = await tx.wallet.update({ where: { id: wallet.id }, data: { balance: { decrement: grandTotal } } });
        await tx.ledgerEntry.create({ data: { walletId: wallet.id, amount: -grandTotal, kind: "ecom_order", refId: session.id, refType: "checkout_session", balanceAfter: updated.balance } });
        await tx.checkoutSession.update({ where: { id: session.id }, data: { status: "PAID", paidAt: new Date() } });
        for (const o of orderResults) {
          await tx.order.update({ where: { id: o.orderId }, data: { status: "PAID", paidAt: new Date() } });
        }
      }

      // clear cart
      await tx.cartItem.deleteMany({ where: { cartId: cart.id } });
      return { sessionId: session.id, orders: orderResults, grandTotal, status: parsed.data.payWithWallet ? "PAID" : "PENDING_PAYMENT" };
    });

    // notifications (outside tx)
    const session = await prisma.checkoutSession.findUnique({ where: { id: result.sessionId }, include: { orders: { include: { merchant: true } } } });
    if (session) {
      for (const o of session.orders) {
        if (o.merchant.ownerUserId) await notify(o.merchant.ownerUserId, { title: "Pesanan baharu", body: `${o.buyerName} · RM${(o.total / 100).toFixed(2)}`, url: `/seller/orders/${o.id}/` });
      }
    }

    return NextResponse.json(result, { status: 201 });
  } catch (e: any) {
    return NextResponse.json({ error: e.message ?? "checkout failed" }, { status: 422 });
  }
}
