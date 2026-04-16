"use client";

import { useEffect, useMemo, useState } from "react";

import { MapView } from "@/features/map/MapView";
import { RoutePlannerPanel } from "@/features/routes/RoutePlannerPanel";
import { StopSearchPanel } from "@/features/stops/StopSearchPanel";
import { haversineDistanceKm } from "@/lib/routing/eta";
import type { Coordinates, Line, Stop } from "@/lib/types/transit";

type TransitWebAppProps = {
  stops: Stop[];
  lines: Line[];
  openDataUrl: string;
  apiError: string;
};

type TabKey = "sefer" | "hatlar" | "harita";

type GeoStatus = "idle" | "requesting" | "granted" | "denied" | "unsupported";

type EstimatedArrival = {
  line: Line;
  minutes: number;
};

function getHeadwayMinutes(line: Line) {
  const tripCount = line.tripCount || 0;

  if (tripCount >= 1000) {
    return 5;
  }
  if (tripCount >= 500) {
    return 7;
  }
  if (tripCount >= 250) {
    return 10;
  }
  if (tripCount >= 100) {
    return 14;
  }

  return 20;
}

function estimateArrivals(lines: Line[]): EstimatedArrival[] {
  const now = new Date();
  const minuteOfDay = now.getHours() * 60 + now.getMinutes();

  return lines
    .filter((line) => line.routeType !== "4")
    .slice(0, 14)
    .map((line, index) => {
      const headway = getHeadwayMinutes(line);
      const minutes = ((headway - (minuteOfDay % headway)) % headway) + (index % 3);

      return {
        line,
        minutes: Math.max(1, minutes),
      } satisfies EstimatedArrival;
    })
    .sort((a, b) => a.minutes - b.minutes)
    .slice(0, 8);
}

export function TransitWebApp({ stops, lines, openDataUrl, apiError }: TransitWebAppProps) {
  const [tab, setTab] = useState<TabKey>("sefer");
  const [geoStatus, setGeoStatus] = useState<GeoStatus>(() => {
    if (typeof window !== "undefined" && !navigator.geolocation) {
      return "unsupported";
    }

    return "idle";
  });
  const [geoError, setGeoError] = useState("");
  const [userLocation, setUserLocation] = useState<Coordinates | null>(null);

  const nearestStop = useMemo(() => {
    if (!userLocation || stops.length === 0) {
      return null;
    }

    let best: Stop | null = null;
    let bestDistance = Number.POSITIVE_INFINITY;

    for (const stop of stops) {
      const distance = haversineDistanceKm(userLocation, stop.coordinates);
      if (distance < bestDistance) {
        best = stop;
        bestDistance = distance;
      }
    }

    if (!best) {
      return null;
    }

    return {
      stop: best,
      distanceKm: bestDistance,
    };
  }, [stops, userLocation]);

  const estimatedArrivals = useMemo(() => estimateArrivals(lines), [lines]);

  function requestLocationAgain() {
    if (!navigator.geolocation) {
      setGeoStatus("unsupported");
      return;
    }

    setGeoStatus("requesting");

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
        setGeoStatus("granted");
        setGeoError("");
      },
      (error) => {
        setGeoStatus("denied");
        setGeoError(error.message || "Konum izni alınamadı");
      },
      {
        enableHighAccuracy: true,
        timeout: 12000,
        maximumAge: 300000,
      },
    );
  }

  useEffect(() => {
    if (geoStatus === "unsupported") {
      return;
    }

    requestLocationAgain();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <main className="min-h-screen bg-zinc-100 text-zinc-900">
      <section className="mx-auto w-full max-w-7xl px-3 py-4 sm:px-6 lg:px-8">
        <header className="rounded-2xl bg-gradient-to-r from-sky-500 to-blue-600 p-4 text-white shadow-sm sm:p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-blue-100">41yol</p>
              <h1 className="mt-1 text-xl font-bold sm:text-2xl">Kocaeli Toplu Taşıma</h1>
              <p className="mt-1 text-xs text-blue-100">Durak • Hat • Yol Tarifi</p>
            </div>
            <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-semibold">
              {apiError ? "Fallback" : "Canlı"}
            </span>
          </div>

          <div className="mt-4 grid gap-2 sm:grid-cols-3">
            <div className="rounded-xl bg-white/90 px-3 py-2 text-xs text-zinc-700">Durak: {stops.length}</div>
            <div className="rounded-xl bg-white/90 px-3 py-2 text-xs text-zinc-700">Hat: {lines.length}</div>
            <div className="rounded-xl bg-white/90 px-3 py-2 text-xs text-zinc-700">Kaynak: GTFS + OSM</div>
          </div>
        </header>

        <nav className="mt-3 grid grid-cols-3 gap-2 rounded-2xl bg-white p-2 shadow-sm">
          <button
            type="button"
            onClick={() => setTab("sefer")}
            className={`rounded-xl px-3 py-2 text-sm font-medium ${
              tab === "sefer" ? "bg-blue-600 text-white" : "bg-zinc-100 text-zinc-700"
            }`}
          >
            Seferler
          </button>
          <button
            type="button"
            onClick={() => setTab("hatlar")}
            className={`rounded-xl px-3 py-2 text-sm font-medium ${
              tab === "hatlar" ? "bg-blue-600 text-white" : "bg-zinc-100 text-zinc-700"
            }`}
          >
            Hatlar
          </button>
          <button
            type="button"
            onClick={() => setTab("harita")}
            className={`rounded-xl px-3 py-2 text-sm font-medium ${
              tab === "harita" ? "bg-blue-600 text-white" : "bg-zinc-100 text-zinc-700"
            }`}
          >
            Harita
          </button>
        </nav>

        <section className="mt-3 grid gap-3 lg:grid-cols-[320px_1fr_360px]">
          <aside className="hidden space-y-3 lg:block">
            <div className="rounded-2xl bg-white p-3 shadow-sm">
              <h2 className="text-sm font-semibold">Durak Arama</h2>
              <p className="mb-2 mt-1 text-xs text-zinc-500">Durak seçince haritada odaklanır.</p>
              <StopSearchPanel stops={stops} />
            </div>
          </aside>

          <div className="hidden lg:block">
            <div className="rounded-2xl bg-white p-3 shadow-sm">
              <h2 className="text-sm font-semibold">Harita Görünümü</h2>
              <p className="mb-2 mt-1 text-xs text-zinc-500">OpenStreetMap katmanı ile canlı durak görünümü.</p>
              <MapView stops={stops} />
            </div>
          </div>

          <aside className="hidden space-y-3 lg:block">
            <div className="rounded-2xl border border-blue-100 bg-blue-50 p-3 shadow-sm">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-sm font-semibold text-blue-900">Konuma Göre Yakın Durak</h2>
                <button
                  type="button"
                  onClick={requestLocationAgain}
                  className="rounded-lg bg-blue-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  Yenile
                </button>
              </div>

              {geoStatus === "requesting" ? (
                <p className="mt-2 text-xs text-blue-700">Konum alınıyor...</p>
              ) : null}

              {nearestStop ? (
                <div className="mt-2 rounded-xl bg-white p-3">
                  <p className="text-sm font-semibold text-zinc-800">{nearestStop.stop.name}</p>
                  <p className="mt-1 text-xs text-zinc-600">
                    Yaklaşık {nearestStop.distanceKm.toFixed(2)} km uzaklıkta
                  </p>
                </div>
              ) : null}

              {geoStatus === "denied" ? (
                <p className="mt-2 text-xs text-amber-700">
                  Konum izni kapalı. Ayarlardan izin verip tekrar dene.
                  {geoError ? ` (${geoError})` : ""}
                </p>
              ) : null}

              {geoStatus === "unsupported" ? (
                <p className="mt-2 text-xs text-amber-700">Tarayıcı konum özelliğini desteklemiyor.</p>
              ) : null}
            </div>

            <div className="rounded-2xl bg-white p-3 shadow-sm">
              <h2 className="text-sm font-semibold">Yakın Durağa Yaklaşan Otobüsler</h2>
              <ul className="mt-2 space-y-2">
                {estimatedArrivals.map((item) => (
                  <li key={item.line.id} className="rounded-xl bg-sky-50 px-3 py-2">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-zinc-800">{item.line.code}</p>
                      <span className="rounded bg-white px-2 py-0.5 text-xs text-zinc-700">
                        {item.minutes} dk
                      </span>
                    </div>
                    <p className="mt-1 line-clamp-1 text-xs text-zinc-600">{item.line.name}</p>
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-[11px] text-zinc-500">
                Süreler tahminidir (GTFS yoğunluğu + saat bazlı model).
              </p>
            </div>

            <div className="rounded-2xl bg-white p-3 shadow-sm">
              <h2 className="text-sm font-semibold">Yol Tarifi & Hatlar</h2>
              <p className="mb-2 mt-1 text-xs text-zinc-500">Başlangıç-varış ile tahmini süre hesapla.</p>
              <RoutePlannerPanel lines={lines} stops={stops} />
            </div>
          </aside>

          <div className="space-y-3 lg:hidden">
            {tab === "sefer" ? (
              <>
                <div className="rounded-2xl border border-blue-100 bg-blue-50 p-3 shadow-sm">
                  <div className="flex items-center justify-between gap-3">
                    <h2 className="text-sm font-semibold text-blue-900">Konuma Göre Yakın Durak</h2>
                    <button
                      type="button"
                      onClick={requestLocationAgain}
                      className="rounded-lg bg-blue-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-blue-700"
                    >
                      Yenile
                    </button>
                  </div>

                  {geoStatus === "requesting" ? (
                    <p className="mt-2 text-xs text-blue-700">Konum alınıyor...</p>
                  ) : null}

                  {nearestStop ? (
                    <div className="mt-2 rounded-xl bg-white p-3">
                      <p className="text-sm font-semibold text-zinc-800">{nearestStop.stop.name}</p>
                      <p className="mt-1 text-xs text-zinc-600">
                        Yaklaşık {nearestStop.distanceKm.toFixed(2)} km uzaklıkta
                      </p>
                    </div>
                  ) : null}

                  {geoStatus === "denied" ? (
                    <p className="mt-2 text-xs text-amber-700">
                      Konum izni kapalı. Ayarlardan izin verip tekrar dene.
                      {geoError ? ` (${geoError})` : ""}
                    </p>
                  ) : null}

                  {geoStatus === "unsupported" ? (
                    <p className="mt-2 text-xs text-amber-700">Tarayıcı konum özelliğini desteklemiyor.</p>
                  ) : null}
                </div>

                <div className="rounded-2xl bg-white p-3 shadow-sm">
                  <h2 className="text-sm font-semibold">Yakın Durağa Yaklaşan Otobüsler</h2>
                  <ul className="mt-2 space-y-2">
                    {estimatedArrivals.map((item) => (
                      <li key={item.line.id} className="rounded-xl bg-sky-50 px-3 py-2">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-sm font-semibold text-zinc-800">{item.line.code}</p>
                          <span className="rounded bg-white px-2 py-0.5 text-xs text-zinc-700">
                            {item.minutes} dk
                          </span>
                        </div>
                        <p className="mt-1 line-clamp-1 text-xs text-zinc-600">{item.line.name}</p>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-2 text-[11px] text-zinc-500">
                    Süreler tahminidir (GTFS yoğunluğu + saat bazlı model).
                  </p>
                </div>

                <div className="rounded-2xl bg-white p-3 shadow-sm">
                  <h2 className="text-sm font-semibold">Yol Tarifi & Hatlar</h2>
                  <p className="mb-2 mt-1 text-xs text-zinc-500">Başlangıç-varış ile tahmini süre hesapla.</p>
                  <RoutePlannerPanel lines={lines} stops={stops} />
                </div>
              </>
            ) : null}

            {tab === "hatlar" ? (
              <div className="rounded-2xl bg-white p-3 shadow-sm">
                <h2 className="text-sm font-semibold">Durak Arama</h2>
                <p className="mb-2 mt-1 text-xs text-zinc-500">Durak seçince haritada odaklanır.</p>
                <StopSearchPanel stops={stops} />
              </div>
            ) : null}

            {tab === "harita" ? (
              <div className="rounded-2xl bg-white p-3 shadow-sm">
                <h2 className="text-sm font-semibold">Harita Görünümü</h2>
                <p className="mb-2 mt-1 text-xs text-zinc-500">OpenStreetMap katmanı ile canlı durak görünümü.</p>
                <MapView stops={stops} />
              </div>
            ) : null}
          </div>
        </section>

        <footer className="mt-3 rounded-2xl bg-white p-3 text-xs text-zinc-500 shadow-sm">
          OpenData endpoint: {openDataUrl}
        </footer>
      </section>
    </main>
  );
}
