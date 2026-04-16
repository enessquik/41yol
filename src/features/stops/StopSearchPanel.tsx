"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import type { Stop } from "@/lib/types/transit";

type StopSearchPanelProps = {
  stops?: Stop[];
};

export function StopSearchPanel({ stops = [] }: StopSearchPanelProps) {
  const [query, setQuery] = useState("");

  const normalizedQuery = query.trim().toLocaleLowerCase("tr-TR");

  const filteredStops = useMemo(() => {
    if (!normalizedQuery) {
      return stops.slice(0, 8);
    }

    return stops
      .filter((stop) => {
        const name = stop.name.toLocaleLowerCase("tr-TR");
        return name.includes(normalizedQuery) || stop.id.includes(normalizedQuery);
      })
      .slice(0, 20);
  }, [stops, normalizedQuery]);

  return (
    <div className="space-y-3">
      <input
        type="text"
        placeholder="Durak ara (ör: Umuttepe)"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        className="w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm outline-none ring-emerald-500 focus:ring"
      />
      <p className="text-xs text-zinc-500">
        {normalizedQuery
          ? `"${query}" için ${filteredStops.length} sonuç`
          : `Toplam ${stops.length} durak`}
      </p>
      <ul className="space-y-2 text-sm text-zinc-700">
        {filteredStops.length > 0 ? (
          filteredStops.map((stop) => (
            <li key={stop.id} className="rounded-lg bg-zinc-50 px-3 py-2">
              <Link
                href={`/harita?stop=${stop.id}`}
                className="block rounded-md outline-none ring-emerald-500 transition hover:bg-emerald-50 focus:ring"
              >
                <p className="font-medium text-zinc-800">{stop.name}</p>
                <p className="text-xs text-zinc-500">Durak ID: {stop.id} • Haritada odakla</p>
              </Link>
            </li>
          ))
        ) : (
          <li className="rounded-lg bg-zinc-50 px-3 py-2 text-zinc-500">
            Sonuç bulunamadı.
          </li>
        )}
      </ul>
    </div>
  );
}
