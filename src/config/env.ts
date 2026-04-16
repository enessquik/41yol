const DEFAULT_BASE_URL = "https://veri.kocaeli.bel.tr";
const DEFAULT_DATASET_ID = "e2a87342-d39a-4742-ae25-165e10d2bc72";
const DEFAULT_TILE_URL = "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";
const DEFAULT_ATTRIBUTION = "&copy; OpenStreetMap contributors";
const DEFAULT_NOMINATIM_URL = "https://nominatim.openstreetmap.org";

export const env = {
  kocaeliApiBaseUrl:
    process.env.KOCAELI_API_BASE_URL?.trim() || DEFAULT_BASE_URL,
  kocaeliDatasetId: process.env.KOCAELI_DATASET_ID?.trim() || DEFAULT_DATASET_ID,
  mapTileUrl: process.env.NEXT_PUBLIC_MAP_TILE_URL?.trim() || DEFAULT_TILE_URL,
  mapAttribution:
    process.env.NEXT_PUBLIC_MAP_ATTRIBUTION?.trim() || DEFAULT_ATTRIBUTION,
  nominatimBaseUrl:
    process.env.NOMINATIM_BASE_URL?.trim() || DEFAULT_NOMINATIM_URL,
  nominatimEmail: process.env.NOMINATIM_EMAIL?.trim() || "",
  useLocalGtfs: (process.env.USE_LOCAL_GTFS?.trim() || "true") === "true",
  dataCacheTtlSeconds: Number.parseInt(
    process.env.DATA_CACHE_TTL_SECONDS?.trim() || "600",
    10,
  ),
};

export function getOpenDataUrl(datasetId: string = env.kocaeliDatasetId) {
  return `${env.kocaeliApiBaseUrl}/api/OpenData/${datasetId}`;
}
