import { prisma } from "../prisma";

export async function creditWallet(userId: string, amount: number, kind: string, refId: string, refType: string) {
  return prisma.$transaction(async (tx) => {
    const wallet = await tx.wallet.upsert({
      where: { userId },
      create: { userId, balance: amount },
      update: { balance: { increment: amount } },
    });
    await tx.ledgerEntry.create({
      data: { walletId: wallet.id, amount, kind, refId, refType, balanceAfter: wallet.balance },
    });
    return wallet;
  });
}

export async function debitWallet(userId: string, amount: number, kind: string, refId: string, refType: string) {
  return prisma.$transaction(async (tx) => {
    const wallet = await tx.wallet.findUnique({ where: { userId } });
    if (!wallet || wallet.balance < amount) throw new Error("insufficient balance");
    const updated = await tx.wallet.update({ where: { id: wallet.id }, data: { balance: { decrement: amount } } });
    await tx.ledgerEntry.create({
      data: { walletId: wallet.id, amount: -amount, kind, refId, refType, balanceAfter: updated.balance },
    });
    return updated;
  });
}
