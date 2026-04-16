"use client";

import { useMemo, useState } from "react";

import { estimatePlanByStops } from "@/lib/routing/eta";
import type { Line, RoutePlan, Stop } from "@/lib/types/transit";

type RoutePlannerPanelProps = {
  lines?: Line[];
  stops?: Stop[];
};

function routeTypeLabel(routeType?: string) {
  if (routeType === "3") {
    return "Otobüs";
  }
  if (routeType === "4") {
    return "Feribot";
  }
  return "Hat";
}

function findStopByQuery(stops: Stop[], query: string): Stop | null {
  const normalizedQuery = query.trim().toLocaleLowerCase("tr-TR");
  if (!normalizedQuery) {
    return null;
  }

  const exactId = stops.find((stop) => stop.id === normalizedQuery);
  if (exactId) {
    return exactId;
  }

  const exactName = stops.find(
    (stop) => stop.name.toLocaleLowerCase("tr-TR") === normalizedQuery,
  );
  if (exactName) {
    return exactName;
  }

  return (
    stops.find((stop) => {
      const name = stop.name.toLocaleLowerCase("tr-TR");
      return name.includes(normalizedQuery) || stop.id.includes(normalizedQuery);
    }) || null
  );
}

export function RoutePlannerPanel({ lines = [], stops = [] }: RoutePlannerPanelProps) {
  const [query, setQuery] = useState("");
  const [fromInput, setFromInput] = useState("");
  const [toInput, setToInput] = useState("");
  const [plan, setPlan] = useState<RoutePlan | null>(null);
  const [planMessage, setPlanMessage] = useState("");

  const normalizedQuery = query.trim().toLocaleLowerCase("tr-TR");

  const filteredLines = useMemo(() => {
    if (!normalizedQuery) {
      return lines.slice(0, 10);
    }

    return lines
      .filter((line) => {
        const code = line.code.toLocaleLowerCase("tr-TR");
        const name = line.name.toLocaleLowerCase("tr-TR");
        return code.includes(normalizedQuery) || name.includes(normalizedQuery);
      })
      .slice(0, 20);
  }, [lines, normalizedQuery]);

  const fromSuggestions = useMemo(() => {
    const q = fromInput.trim().toLocaleLowerCase("tr-TR");
    if (!q) {
      return stops.slice(0, 5);
    }

    return stops
      .filter((stop) => {
        const name = stop.name.toLocaleLowerCase("tr-TR");
        return name.includes(q) || stop.id.includes(q);
      })
      .slice(0, 5);
  }, [stops, fromInput]);

  const toSuggestions = useMemo(() => {
    const q = toInput.trim().toLocaleLowerCase("tr-TR");
    if (!q) {
      return stops.slice(0, 5);
    }

    return stops
      .filter((stop) => {
        const name = stop.name.toLocaleLowerCase("tr-TR");
        return name.includes(q) || stop.id.includes(q);
      })
      .slice(0, 5);
  }, [stops, toInput]);

  function createEstimate() {
    const fromStop = findStopByQuery(stops, fromInput);
    const toStop = findStopByQuery(stops, toInput);

    if (!fromStop || !toStop) {
      setPlan(null);
      setPlanMessage("Başlangıç ve varış için geçerli durak adı/ID gir.");
      return;
    }

    if (fromStop.id === toStop.id) {
      setPlan(null);
      setPlanMessage("Başlangıç ve varış aynı durak olamaz.");
      return;
    }

    const nextPlan = estimatePlanByStops(fromStop, toStop);
    setPlan(nextPlan);
    setPlanMessage("");
  }

  return (
    <div className="space-y-3">
      <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
        Tahmini Yol Süresi (MVP)
      </p>
      <input
        type="text"
        placeholder="Başlangıç durağı (ad veya id)"
        value={fromInput}
        onChange={(event) => setFromInput(event.target.value)}
        className="w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm outline-none ring-emerald-500 focus:ring"
      />
      {fromInput ? (
        <ul className="space-y-1 text-xs text-zinc-600">
          {fromSuggestions.map((stop) => (
            <li key={`from-${stop.id}`} className="rounded bg-zinc-50 px-2 py-1">
              {stop.name} ({stop.id})
            </li>
          ))}
        </ul>
      ) : null}

      <input
        type="text"
        placeholder="Varış durağı (ad veya id)"
        value={toInput}
        onChange={(event) => setToInput(event.target.value)}
        className="w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm outline-none ring-emerald-500 focus:ring"
      />
      {toInput ? (
        <ul className="space-y-1 text-xs text-zinc-600">
          {toSuggestions.map((stop) => (
            <li key={`to-${stop.id}`} className="rounded bg-zinc-50 px-2 py-1">
              {stop.name} ({stop.id})
            </li>
          ))}
        </ul>
      ) : null}

      <button
        type="button"
        onClick={createEstimate}
        className="w-full rounded-xl bg-emerald-600 px-3 py-2 text-sm font-medium text-white hover:bg-emerald-700"
      >
        Tahmini Süre Hesapla
      </button>

      {plan ? (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-900">
          <p className="font-semibold">{plan.from} → {plan.to}</p>
          <p className="mt-1">Tahmini mesafe: {plan.distanceKm} km</p>
          <p className="mt-1">Tahmini süre: ~{plan.estimatedMinutes} dk</p>
          <p className="mt-1 text-xs text-emerald-800">
            Bu değer canlı trafik değil; mesafe + saat bazlı katsayı ile hesaplanır.
          </p>
        </div>
      ) : null}

      {planMessage ? (
        <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
          {planMessage}
        </p>
      ) : null}

      <hr className="my-2 border-zinc-200" />
      <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
        Hat Arama
      </p>
      <input
        type="text"
        placeholder="Hat ara (ör: 80, Umuttepe)"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        className="w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm outline-none ring-emerald-500 focus:ring"
      />

      <p className="text-xs text-zinc-500">
        {normalizedQuery
          ? `"${query}" için ${filteredLines.length} hat`
          : `Toplam ${lines.length} hat`}
      </p>

      <ul className="max-h-[260px] space-y-2 overflow-auto pr-1 text-sm text-zinc-700">
        {filteredLines.length > 0 ? (
          filteredLines.map((line) => (
            <li key={line.id} className="rounded-lg bg-zinc-50 px-3 py-2">
              <div className="flex items-center justify-between gap-2">
                <p className="font-semibold text-zinc-800">{line.code}</p>
                <span
                  className="inline-flex items-center rounded-md border border-zinc-200 px-2 py-0.5 text-[11px] text-zinc-600"
                  style={{ borderColor: line.color || undefined }}
                >
                  {routeTypeLabel(line.routeType)}
                </span>
              </div>
              <p className="mt-1 text-xs text-zinc-600">{line.name}</p>
              <p className="mt-1 text-[11px] text-zinc-500">Sefer sayısı: {line.tripCount ?? 0}</p>
            </li>
          ))
        ) : (
          <li className="rounded-lg bg-zinc-50 px-3 py-2 text-zinc-500">Sonuç bulunamadı.</li>
        )}
      </ul>

      <p className="text-xs text-amber-700">
        Not: Durağa göre geçen hat listesi için `stop_times.txt` dosyası da gerekli.
      </p>
    </div>
  );
}
