import type { Stop } from "@/lib/types/transit";

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === "object" && value !== null;
}

function getByKeys(record: UnknownRecord, keys: string[]) {
  for (const key of keys) {
    if (key in record) {
      return record[key];
    }
  }
  return undefined;
}

function parseCoordinate(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }

  if (typeof value === "string") {
    const normalized = value.trim().replace(",", ".");
    const parsed = Number.parseFloat(normalized);
    return Number.isFinite(parsed) ? parsed : null;
  }

  return null;
}

function toArray(payload: unknown): unknown[] {
  if (Array.isArray(payload)) {
    return payload;
  }

  if (!isRecord(payload)) {
    return [];
  }

  const topLevelArrayKeys = ["data", "result", "results", "items", "value", "records"];
  const topLevelArray = getByKeys(payload, topLevelArrayKeys);

  if (Array.isArray(topLevelArray)) {
    return topLevelArray;
  }

  if (isRecord(topLevelArray)) {
    for (const value of Object.values(topLevelArray)) {
      if (Array.isArray(value)) {
        return value;
      }
    }
  }

  return [];
}

export function normalizeStopsFromOpenData(payload: unknown): Stop[] {
  const items = toArray(payload);

  return items
    .map((item, index) => {
      if (!isRecord(item)) {
        return null;
      }

      const rawId = getByKeys(item, [
        "id",
        "ID",
        "stop_id",
        "stopId",
        "durak_id",
        "durakId",
        "DURAK_ID",
        "OBJECTID",
      ]);

      const rawName = getByKeys(item, [
        "name",
        "NAME",
        "stop_name",
        "stopName",
        "durak_adi",
        "durakAdi",
        "DURAK_ADI",
        "DURAKADI",
        "title",
      ]);

      const rawLat = getByKeys(item, [
        "lat",
        "LAT",
        "latitude",
        "stop_lat",
        "enlem",
        "ENLEM",
        "y",
        "Y",
      ]);

      const rawLng = getByKeys(item, [
        "lng",
        "LNG",
        "lon",
        "LON",
        "longitude",
        "stop_lon",
        "boylam",
        "BOYLAM",
        "x",
        "X",
      ]);

      const lat = parseCoordinate(rawLat);
      const lng = parseCoordinate(rawLng);

      const id = String(rawId ?? `stop-${index + 1}`);
      const name = String(rawName ?? "İsimsiz Durak");

      if (lat === null || lng === null) {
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
