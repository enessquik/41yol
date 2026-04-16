"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { LatLngBoundsLiteral } from "leaflet";
import { useSearchParams } from "next/navigation";
import {
  CircleMarker,
  MapContainer,
  Popup,
  TileLayer,
  useMap,
  useMapEvents,
} from "react-leaflet";

import type { Stop } from "@/lib/types/transit";

type MapClientProps = {
  stops: Stop[];
  tileUrl: string;
  attribution: string;
};

const KOCAELI_CENTER: [number, number] = [40.7654, 29.9408];
const MAX_MARKERS_IN_VIEW = 1500;

type FocusToStopProps = {
  selectedStop: Stop | null;
};

function FocusToStop({ selectedStop }: FocusToStopProps) {
  const map = useMap();

  useEffect(() => {
    if (!selectedStop) {
      return;
    }

    map.flyTo([selectedStop.coordinates.lat, selectedStop.coordinates.lng], 15, {
      duration: 0.9,
    });
  }, [map, selectedStop]);

  return null;
}

type MapBoundsWatcherProps = {
  onBoundsChange: (bounds: LatLngBoundsLiteral) => void;
};

function MapBoundsWatcher({ onBoundsChange }: MapBoundsWatcherProps) {
  const map = useMapEvents({
    moveend() {
      const bounds = map.getBounds();
      onBoundsChange([
        [bounds.getSouth(), bounds.getWest()],
        [bounds.getNorth(), bounds.getEast()],
      ]);
    },
    zoomend() {
      const bounds = map.getBounds();
      onBoundsChange([
        [bounds.getSouth(), bounds.getWest()],
        [bounds.getNorth(), bounds.getEast()],
      ]);
    },
  });

  useEffect(() => {
    const bounds = map.getBounds();
    onBoundsChange([
      [bounds.getSouth(), bounds.getWest()],
      [bounds.getNorth(), bounds.getEast()],
    ]);
  }, [map, onBoundsChange]);

  return null;
}

export function MapClient({ stops, tileUrl, attribution }: MapClientProps) {
  const searchParams = useSearchParams();
  const selectedStopId = searchParams.get("stop")?.trim() || "";
  const [bounds, setBounds] = useState<LatLngBoundsLiteral | null>(null);

  const onBoundsChange = useCallback((nextBounds: LatLngBoundsLiteral) => {
    setBounds(nextBounds);
  }, []);

  const visibleStops = useMemo(() => {
    if (!bounds) {
      return stops.slice(0, MAX_MARKERS_IN_VIEW);
    }

    const [[south, west], [north, east]] = bounds;

    const filtered = stops.filter((stop) => {
      const { lat, lng } = stop.coordinates;
      return lat >= south && lat <= north && lng >= west && lng <= east;
    });

    if (filtered.length <= MAX_MARKERS_IN_VIEW) {
      return filtered;
    }

    return filtered.slice(0, MAX_MARKERS_IN_VIEW);
  }, [bounds, stops]);

  const selectedStop = useMemo(
    () => stops.find((stop) => stop.id === selectedStopId) || null,
    [selectedStopId, stops],
  );

  const markersToRender = useMemo(() => {
    if (!selectedStop) {
      return visibleStops;
    }

    const selectedExists = visibleStops.some((stop) => stop.id === selectedStop.id);
    if (selectedExists) {
      return visibleStops;
    }

    return [selectedStop, ...visibleStops].slice(0, MAX_MARKERS_IN_VIEW);
  }, [selectedStop, visibleStops]);

  const center = useMemo<[number, number]>(() => {
    if (selectedStop) {
      return [selectedStop.coordinates.lat, selectedStop.coordinates.lng];
    }

    if (visibleStops.length === 0) {
      return KOCAELI_CENTER;
    }

    return [visibleStops[0].coordinates.lat, visibleStops[0].coordinates.lng];
  }, [selectedStop, visibleStops]);

  return (
    <div className="space-y-2">
      <MapContainer
        center={center}
        zoom={11}
        scrollWheelZoom
        className="h-[480px] w-full rounded-2xl"
      >
        <TileLayer attribution={attribution} url={tileUrl} />
        <MapBoundsWatcher onBoundsChange={onBoundsChange} />
        <FocusToStop selectedStop={selectedStop} />

        {markersToRender.map((stop) => (
          <CircleMarker
            key={stop.id}
            center={[stop.coordinates.lat, stop.coordinates.lng]}
            radius={stop.id === selectedStopId ? 8 : 4}
            pathOptions={
              stop.id === selectedStopId
                ? { color: "#dc2626", fillColor: "#ef4444", fillOpacity: 0.95 }
                : { color: "#059669", fillColor: "#10b981", fillOpacity: 0.85 }
            }
          >
            <Popup>
              <div className="min-w-[180px]">
                <p className="text-sm font-semibold">{stop.name}</p>
                <p className="mt-1 text-xs text-zinc-600">Durak ID: {stop.id}</p>
                {stop.id === selectedStopId ? (
                  <p className="mt-1 text-xs font-semibold text-red-600">Seçili durak</p>
                ) : null}
              </div>
            </Popup>
          </CircleMarker>
        ))}
      </MapContainer>

      <p className="text-xs text-zinc-600">
        Haritada {markersToRender.length} durak gösteriliyor
        {stops.length > markersToRender.length ? ` (toplam ${stops.length})` : ""}.
        {selectedStop ? ` Seçili: ${selectedStop.name}.` : ""}
      </p>
    </div>
  );
}
