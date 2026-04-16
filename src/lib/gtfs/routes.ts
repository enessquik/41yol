import "server-only";

import { readFile } from "node:fs/promises";
import path from "node:path";

import type { Line } from "@/lib/types/transit";
import { parseCsvContent } from "@/lib/gtfs/csv";

function normalizeColor(value: string | undefined): string | undefined {
  if (!value) {
    return undefined;
  }

  const trimmed = value.trim();
  if (!trimmed) {
    return undefined;
  }

  return trimmed.startsWith("#") ? trimmed : `#${trimmed}`;
}

async function getTripCountsByRouteId(): Promise<Map<string, number>> {
  const tripsPath = path.join(process.cwd(), "datasets", "trips.txt");
  const tripsContent = await readFile(tripsPath, "utf8");
  const { headers, rows } = parseCsvContent(tripsContent);

  const routeIdIdx = headers.findIndex((h) => h === "route_id");
  if (routeIdIdx < 0) {
    return new Map();
  }

  const counts = new Map<string, number>();

  for (const row of rows) {
    const routeId = row[routeIdIdx]?.trim();
    if (!routeId) {
      continue;
    }

    counts.set(routeId, (counts.get(routeId) || 0) + 1);
  }

  return counts;
}

export async function loadGtfsLinesFromFiles(): Promise<Line[]> {
  const routesPath = path.join(process.cwd(), "datasets", "routes.txt");
  const routesContent = await readFile(routesPath, "utf8");
  const { headers, rows } = parseCsvContent(routesContent);

  const routeIdIdx = headers.findIndex((h) => h === "route_id");
  const shortNameIdx = headers.findIndex((h) => h === "route_short_name");
  const longNameIdx = headers.findIndex((h) => h === "route_long_name");
  const routeTypeIdx = headers.findIndex((h) => h === "route_type");
  const routeColorIdx = headers.findIndex((h) => h === "route_color");

  if (routeIdIdx < 0 || shortNameIdx < 0 || longNameIdx < 0) {
    return [];
  }

  const tripCountsByRouteId = await getTripCountsByRouteId();
  const seen = new Set<string>();

  return rows
    .map((row): Line | null => {
      const id = row[routeIdIdx]?.trim();
      const code = row[shortNameIdx]?.trim();
      const name = row[longNameIdx]?.trim();
      const routeType = row[routeTypeIdx]?.trim();
      const color = normalizeColor(row[routeColorIdx]);

      if (!id || !code || seen.has(id)) {
        return null;
      }

      seen.add(id);

      const line: Line = {
        id,
        code,
        name: name || code,
        routeType,
        tripCount: tripCountsByRouteId.get(id) || 0,
      };

      if (color) {
        line.color = color;
      }

      return line;
    })
    .filter((line): line is Line => line !== null);
}
