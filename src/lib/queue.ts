import { Preferences } from "@capacitor/preferences";

const KEY = "sekkito:pending";

export type PendingMutation = {
  id: string;
  method: "POST" | "PUT" | "DELETE";
  path: string;
  body?: unknown;
  idempotencyKey: string;
  createdAt: number;
  attempts: number;
  /** Epoch ms; if set and passed, item is dropped on flush (time-sensitive actions like ride cancel). */
  expiresAt?: number;
};

async function readQueue(): Promise<PendingMutation[]> {
  const { value } = await Preferences.get({ key: KEY });
  return value ? (JSON.parse(value) as PendingMutation[]) : [];
}
async function writeQueue(items: PendingMutation[]) {
  await Preferences.set({ key: KEY, value: JSON.stringify(items) });
}

export async function enqueue(
  m: Pick<PendingMutation, "method" | "path" | "body" | "expiresAt">,
): Promise<PendingMutation> {
  const items = await readQueue();
  const next: PendingMutation = {
    ...m,
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    idempotencyKey: crypto.randomUUID(),
    createdAt: Date.now(),
    attempts: 0,
  };
  items.push(next);
  await writeQueue(items);
  return next;
}

export async function flushQueue(): Promise<{ sent: number; remaining: number; dropped: number }> {
  const items = await readQueue();
  if (items.length === 0) return { sent: 0, remaining: 0, dropped: 0 };

  const remaining: PendingMutation[] = [];
  let sent = 0;
  let dropped = 0;
  const base = (process.env.NEXT_PUBLIC_API_URL ?? "").replace(/\/$/, "");
  const now = Date.now();

  for (const m of items) {
    if (m.expiresAt && m.expiresAt < now) {
      dropped++;
      continue;
    }
    try {
      const body =
        m.body && typeof m.body === "object"
          ? { ...(m.body as Record<string, unknown>), idempotencyKey: m.idempotencyKey }
          : m.body;
      const res = await fetch(`${base}${m.path}`, {
        method: m.method,
        headers: { "Content-Type": "application/json" },
        body: body ? JSON.stringify(body) : undefined,
      });
      if (res.ok || res.status === 409) sent++;
      else if (res.status >= 500 || res.status === 429)
        remaining.push({ ...m, attempts: m.attempts + 1 });
      else dropped++; // 4xx (not 409) => drop
    } catch {
      remaining.push({ ...m, attempts: m.attempts + 1 });
    }
  }
  await writeQueue(remaining);
  return { sent, remaining: remaining.length, dropped };
}

export async function pendingCount(): Promise<number> {
  return (await readQueue()).length;
}
