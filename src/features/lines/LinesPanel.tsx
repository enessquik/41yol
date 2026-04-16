"use client";

import { useMemo, useState } from "react";

import type { Line } from "@/lib/types/transit";

type LinesPanelProps = {
  lines: Line[];
};

export function LinesPanel({ lines }: LinesPanelProps) {
  const [query, setQuery] = useState("");
  const normalizedQuery = query.trim().toLocaleLowerCase("tr-TR");

  const filtered = useMemo(() => {
    if (!normalizedQuery) {
      return lines.slice(0, 40);
    }

    return lines
      .filter((line) => {
        const code = line.code.toLocaleLowerCase("tr-TR");
        const name = line.name.toLocaleLowerCase("tr-TR");
        return code.includes(normalizedQuery) || name.includes(normalizedQuery);
      })
      .slice(0, 80);
  }, [lines, normalizedQuery]);

  return (
    <section className="rounded-2xl bg-white p-4 shadow-sm">
      <input
        type="text"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Hat ara (ör: 80, Umuttepe)"
        className="w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm outline-none ring-blue-500 focus:ring"
      />

      <p className="mt-2 text-xs text-zinc-500">
        {normalizedQuery ? `"${query}" için ${filtered.length} sonuç` : `Toplam ${lines.length} hat`}
      </p>

      <ul className="mt-3 grid gap-2 sm:grid-cols-2">
        {filtered.map((line) => (
          <li key={line.id} className="rounded-xl bg-zinc-50 px-3 py-2">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-semibold text-zinc-800">{line.code}</p>
              {line.routeType ? (
                <span className="rounded bg-white px-2 py-0.5 text-[11px] text-zinc-600">
                  {line.routeType === "3" ? "Otobüs" : line.routeType === "4" ? "Feribot" : "Hat"}
                </span>
              ) : null}
            </div>
            <p className="mt-1 line-clamp-1 text-xs text-zinc-600">{line.name}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
