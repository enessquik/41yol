import "server-only";

import { readFile } from "node:fs/promises";
import path from "node:path";

import type { Stop } from "@/lib/types/transit";
import { parseCsvContent } from "@/lib/gtfs/csv";

export async function loadGtfsStopsFromFile(): Promise<Stop[]> {
  const filePath = path.join(process.cwd(), "datasets", "stops.txt");
  const content = await readFile(filePath, "utf8");

  const { headers, rows } = parseCsvContent(content);

  if (headers.length === 0 || rows.length === 0) {
    return [];
  }

  const indexOf = (headerName: string) => headers.findIndex((h) => h === headerName);

  const stopIdIdx = indexOf("stop_id");
  const stopNameIdx = indexOf("stop_name");
  const stopLatIdx = indexOf("stop_lat");
  const stopLonIdx = indexOf("stop_lon");

  if (stopIdIdx < 0 || stopNameIdx < 0 || stopLatIdx < 0 || stopLonIdx < 0) {
    return [];
  }

  return rows
    .map((row) => {
      const id = row[stopIdIdx]?.trim();
      const name = row[stopNameIdx]?.trim();
      const lat = Number.parseFloat(row[stopLatIdx] || "");
      const lng = Number.parseFloat(row[stopLonIdx] || "");

      if (!id || !name || !Number.isFinite(lat) || !Number.isFinite(lng)) {
        return null;
      }

      return {
        id,
        name,
        coordinates: { lat, lng },
      } satisfies Stop;
    })
    .filter((stop): stop is Stop => stop !== null);
}
