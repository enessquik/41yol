"use client";

import dynamic from "next/dynamic";

import type { Stop } from "@/lib/types/transit";

const tileUrl =
  process.env.NEXT_PUBLIC_MAP_TILE_URL?.trim() ||
  "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";

const attribution =
  process.env.NEXT_PUBLIC_MAP_ATTRIBUTION?.trim() ||
  "&copy; OpenStreetMap contributors";

const MapClient = dynamic(() => import("@/features/map/MapClient").then((m) => m.MapClient), {
  ssr: false,
  loading: () => (
    <div className="flex h-[480px] items-center justify-center rounded-2xl border border-zinc-200 bg-zinc-50 text-zinc-500">
      Harita yükleniyor...
    </div>
  ),
});

type MapViewProps = {
  stops: Stop[];
};

export function MapView({ stops }: MapViewProps) {
  return <MapClient stops={stops} tileUrl={tileUrl} attribution={attribution} />;
}
