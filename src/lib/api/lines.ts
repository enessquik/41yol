import { env } from "@/config/env";
import { loadGtfsLinesFromFiles } from "@/lib/gtfs/routes";
import { getCachedValue } from "@/lib/server/cache";
import type { Line } from "@/lib/types/transit";

export async function getLines(): Promise<Line[]> {
  const ttlMs = Math.max(30, env.dataCacheTtlSeconds) * 1000;

  if (env.useLocalGtfs) {
    return getCachedValue("lines:gtfs", ttlMs, loadGtfsLinesFromFiles);
  }

  return getCachedValue("lines:empty", ttlMs, async () => []);
}
