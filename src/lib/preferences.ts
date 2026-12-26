import { Preferences } from "@capacitor/preferences";
import type { Opportunity, Station } from "@/lib/types";

const STATIONS_KEY = "sekkito_stations_v1";
const OPPORTUNITIES_KEY = "sekkito_opportunities_v1";
const PROFILE_KEY = "rider_profile";
const META_KEY = "sekkito_cache_meta_v1";

type CacheMeta = {
  stationsUpdatedAt?: string;
  opportunitiesUpdatedAt?: string;
};

async function readJson<T>(key: string): Promise<T | null> {
  const { value } = await Preferences.get({ key });
  if (!value) return null;
  try {
    return JSON.parse(value) as T;
  } catch {
    return null;
  }
}

async function writeJson(key: string, value: unknown): Promise<void> {
  await Preferences.set({ key, value: JSON.stringify(value) });
}

export async function cacheStations(stations: Station[]): Promise<void> {
  await writeJson(STATIONS_KEY, stations);
  const meta = (await readJson<CacheMeta>(META_KEY)) ?? {};
  meta.stationsUpdatedAt = new Date().toISOString();
  await writeJson(META_KEY, meta);
}

export async function getCachedStations(): Promise<Station[] | null> {
  return readJson<Station[]>(STATIONS_KEY);
}

export async function cacheOpportunities(opportunities: Opportunity[]): Promise<void> {
  await writeJson(OPPORTUNITIES_KEY, opportunities);
  const meta = (await readJson<CacheMeta>(META_KEY)) ?? {};
  meta.opportunitiesUpdatedAt = new Date().toISOString();
  await writeJson(META_KEY, meta);
}

export async function getCachedOpportunities(): Promise<Opportunity[] | null> {
  return readJson<Opportunity[]>(OPPORTUNITIES_KEY);
}

export async function getCacheMeta(): Promise<CacheMeta> {
  return (await readJson<CacheMeta>(META_KEY)) ?? {};
}

export async function cachePenumpangProfile(profile: { name?: string; phone?: string }): Promise<void> {
  await writeJson(PROFILE_KEY, profile);
}

export async function getCachedPenumpangProfile(): Promise<{ name?: string; phone?: string } | null> {
  return readJson<{ name?: string; phone?: string }>(PROFILE_KEY);
}
