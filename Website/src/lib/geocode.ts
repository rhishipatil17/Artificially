import "server-only";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { geocodeCache } from "@/db/schema";

export type GeoPoint = { latitude: number; longitude: number; displayName: string };

// Nominatim's usage policy allows at most 1 request per second per application.
// Chain requests so this process never exceeds that.
let queue: Promise<unknown> = Promise.resolve();
let lastRequestAt = 0;

function throttled<T>(fn: () => Promise<T>): Promise<T> {
  const run = queue.then(async () => {
    const wait = lastRequestAt + 1100 - Date.now();
    if (wait > 0) await new Promise((r) => setTimeout(r, wait));
    lastRequestAt = Date.now();
    return fn();
  });
  queue = run.catch(() => undefined);
  return run;
}

function normalize(query: string) {
  return query.trim().toLowerCase().replace(/\s+/g, " ");
}

async function fetchNominatim(query: string): Promise<GeoPoint | null> {
  const params = new URLSearchParams({ q: query, format: "jsonv2", limit: "1", addressdetails: "0" });
  const countries = process.env.GEOCODER_COUNTRY_CODES?.trim();
  if (countries) params.set("countrycodes", countries);

  const res = await fetch(`https://nominatim.openstreetmap.org/search?${params}`, {
    headers: {
      "User-Agent": process.env.GEOCODER_USER_AGENT || "ClassFinder/1.0",
      "Accept-Language": "en",
    },
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`Geocoder responded ${res.status}`);

  const results = (await res.json()) as Array<{ lat: string; lon: string; display_name: string }>;
  const first = results[0];
  if (!first) return null;
  return { latitude: Number(first.lat), longitude: Number(first.lon), displayName: first.display_name };
}

/**
 * Turn a place name or address into coordinates. Results are cached in the
 * database, so repeated searches for the same place don't hit the geocoder.
 * Returns null when the place can't be found.
 */
export async function geocode(query: string): Promise<GeoPoint | null> {
  const key = normalize(query);
  if (!key) return null;

  const [cached] = await db.select().from(geocodeCache).where(eq(geocodeCache.query, key)).limit(1);
  if (cached) return { latitude: cached.latitude, longitude: cached.longitude, displayName: cached.displayName };

  const point = await throttled(() => fetchNominatim(query));
  if (point) {
    await db
      .insert(geocodeCache)
      .values({ query: key, ...point })
      .onConflictDoNothing();
  }
  return point;
}
