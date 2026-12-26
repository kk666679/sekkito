import { Preferences } from "@capacitor/preferences";
import { enqueue, flushQueue } from "./queue";
import type { Opportunity, Station, Product, Cart, CheckoutPayload, CheckoutResult, Order, BookingListing, Booking, RideRequest, Trip } from "@/lib/types";

const API_URL = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "";

type ApiOptions = RequestInit & { timeoutMs?: number };

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export async function apiFetch<T>(path: string, options: ApiOptions = {}): Promise<T> {
  const { timeoutMs = 15000, headers, ...rest } = options;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${API_URL}${path.startsWith("/") ? path : `/${path}`}`, {
      ...rest,
      headers: { "Content-Type": "application/json", ...(headers ?? {}) },
      signal: controller.signal,
    });
    if (!res.ok) {
      const text = await res.text().catch(() => "");
      throw new ApiError(res.status, text || `Request failed (${res.status})`);
    }
    if (res.status === 204) return undefined as T;
    return (await res.json()) as T;
  } finally {
    clearTimeout(timer);
  }
}

const cacheKey = (path: string) => `cache:${path}`;

export async function fetchCached<T>(path: string): Promise<{ data: T | null; fromCache: boolean }> {
  try {
    const url = `${API_URL}${path.startsWith("/") ? path : `/${path}`}`;
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = (await res.json()) as T;
    await Preferences.set({ key: cacheKey(path), value: JSON.stringify(data) });
    return { data, fromCache: false };
  } catch {
    const { value } = await Preferences.get({ key: cacheKey(path) });
    if (value) return { data: JSON.parse(value) as T, fromCache: true };
    return { data: null, fromCache: false };
  }
}

export async function readCache<T>(path: string): Promise<T | null> {
  const { value } = await Preferences.get({ key: cacheKey(path) });
  return value ? (JSON.parse(value) as T) : null;
}
export async function writeCache<T>(path: string, v: T): Promise<void> {
  await Preferences.set({ key: cacheKey(path), value: JSON.stringify(v) });
}

/** Online -> immediate POST. Offline / 5xx -> enqueue. */
export async function postOrQueue(
  path: string,
  body: unknown,
  opts?: { expiresAt?: number },
): Promise<{ queued: boolean; ok: boolean; data?: any }> {
  try {
    const url = `${API_URL}${path.startsWith("/") ? path : `/${path}`}`;
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => null);
    if (res.ok || res.status === 409) return { queued: false, ok: true, data };
    if (res.status >= 500) {
      await enqueue({ method: "POST", path, body, expiresAt: opts?.expiresAt });
      return { queued: true, ok: true };
    }
    return { queued: false, ok: false, data };
  } catch {
    await enqueue({ method: "POST", path, body, expiresAt: opts?.expiresAt });
    void flushQueue();
    return { queued: true, ok: true };
  }
}

export const api = {
  getStations: () => apiFetch<Station[]>("/stations"),
  getOpportunities: (type = "ALL") => apiFetch<Opportunity[]>(`/opportunities?type=${encodeURIComponent(type)}`),
  getOpportunity: (id: string) => apiFetch<Opportunity>(`/opportunities/${encodeURIComponent(id)}`),
  getCart: () => apiFetch<Cart>("/cart"),
  addKeCart: (productId: string, qty = 1) => apiFetch<{ ok: boolean }>("/cart/items", { method: "POST", body: JSON.stringify({ productId, qty }) }),
  updateCartItem: (itemId: string, qty: number) => apiFetch<{ ok: boolean }>("/cart/items", { method: "PATCH", body: JSON.stringify({ itemId, qty }) }),
  clearCart: () => apiFetch<{ ok: boolean }>("/cart", { method: "DELETE" }),
  checkout: (payload: CheckoutPayload) => apiFetch<CheckoutResult>("/checkout", { method: "POST", body: JSON.stringify(payload) }),
  getOrders: () => apiFetch<Order[]>("/orders"),
  getOrder: (id: string) => apiFetch<Order>(`/orders/${id}`),
  getStays: () => apiFetch<BookingListing[]>("/stays"),
  getStay: (id: string) => apiFetch<BookingListing>(`/stays/${id}`),
  getBookings: () => apiFetch<Booking[]>("/bookings"),
  requestRide: (payload: any) => apiFetch<{ requestId: string; estimatedFare: number; status: string; trip: Trip | null }>("/rides/request", { method: "POST", body: JSON.stringify(payload) }),
  getRideRequest: (id: string) => apiFetch<any>(`/rides/${id}`),
  getTrip: (id: string) => apiFetch<Trip>(`/trips/${id}`),
};
