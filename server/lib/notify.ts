import { prisma } from "../prisma";

export async function notify(userId: string, n: { title: string; body: string; url?: string }) {
  return prisma.notification.create({ data: { userId, ...n } });
}
