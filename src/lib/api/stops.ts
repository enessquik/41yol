import { fetchOpenData } from "@/lib/api/opendata";
import { env } from "@/config/env";
import { loadGtfsStopsFromFile } from "@/lib/gtfs/stops";
import { normalizeStopsFromOpenData } from "@/lib/normalize/opendata";
import { getCachedValue } from "@/lib/server/cache";
import type { Stop } from "@/lib/types/transit";

export async function getStops(): Promise<Stop[]> {
  const ttlMs = Math.max(30, env.dataCacheTtlSeconds) * 1000;

  if (env.useLocalGtfs) {
    return getCachedValue("stops:gtfs", ttlMs, loadGtfsStopsFromFile);
  }

  return getCachedValue("stops:opendata", ttlMs, async () => {
    const payload = await fetchOpenData();
    const stops = normalizeStopsFromOpenData(payload);

    if (stops.length === 0) {
      throw new Error("OpenData stops verisi boş döndü");
    }

    return stops;
  });
}
