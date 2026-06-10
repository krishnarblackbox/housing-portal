"use client";
import { useState, useMemo } from "react";
import useSWR from "swr";
import { PropertyRecord } from "@/lib/types";
import { useMarketStore } from "@/lib/store";

const fetcher = (url: string) =>
  fetch(url).then((r) => r.json());

type SortKey = keyof PropertyRecord;

export default function PropertyTable() {
  const { filters } = useMarketStore();
  const [sortKey, setSortKey] = useState<SortKey>("price");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 10;

  const params = new URLSearchParams();
  if (filters.bedrooms) params.set("bedrooms", String(filters.bedrooms));
  if (filters.minYear) params.set("minYear", String(filters.minYear));
  if (filters.maxYear) params.set("maxYear", String(filters.maxYear));
  if (filters.minPrice) params.set("minPrice", String(filters.minPrice));
  if (filters.maxPrice) params.set("maxPrice", String(filters.maxPrice));

  const { data, isLoading, error } = useSWR<PropertyRecord[]>(
    `/api/market/properties?${params.toString()}`,
    fetcher
  );

  // Guard: data must be a non-empty array
  const safeData: PropertyRecord[] = Array.isArray(data) ? data : [];

  const sorted = useMemo(() => {
    if (safeData.length === 0) return [];
    return [...safeData].sort((a, b) => {
      const av = a[sortKey] as number;
      const bv = b[sortKey] as number;
      return sortDir === "asc" ? av - bv : bv - av;
    });
  }, [safeData, sortKey, sortDir]);

  const paged = sorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const totalPages = Math.ceil(sorted.length / PAGE_SIZE);

  const handleSort = (key: SortKey) => {
    if (key === sortKey) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else { setSortKey(key); setSortDir("desc"); }
    setPage(1);
  };

  const cols: { key: SortKey; label: string; fmt?: (v: number) => string }[] = [
    { key: "id", label: "ID" },
    { key: "squareFootage", label: "Sq Ft", fmt: (v) => v.toLocaleString() },
    { key: "bedrooms", label: "Beds" },
    { key: "bathrooms", label: "Baths" },
    { key: "yearBuilt", label: "Year" },
    { key: "lotSize", label: "Lot Sz", fmt: (v) => v.toLocaleString() },
    { key: "distanceToCityCenter", label: "Dist (mi)", fmt: (v) => v.toFixed(1) },
    { key: "schoolRating", label: "School", fmt: (v) => v.toFixed(1) },
    { key: "price", label: "Price", fmt: (v) => `$${v.toLocaleString()}` },
  ];

  if (isLoading) return <div className="h-48 bg-slate-700/30 rounded-lg animate-pulse" />;

  if (error || safeData.length === 0) {
    return (
      <div className="h-32 flex items-center justify-center text-slate-500 text-sm rounded-lg border border-slate-700">
        {error ? "Market API unavailable — start the Java backend." : "No properties match the current filters."}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex justify-between items-center">
        <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">
          Properties ({sorted.length})
        </h3>
        <a
          href={`/api/market/export?${params.toString()}`}
          download="properties.csv"
          className="text-xs bg-emerald-700 hover:bg-emerald-600 text-white px-3 py-1.5 rounded-lg transition-colors"
        >
          Export CSV
        </a>
      </div>
      <div className="overflow-x-auto rounded-lg border border-slate-700">
        <table className="w-full text-sm">
          <thead className="bg-slate-800">
            <tr>
              {cols.map((c) => (
                <th
                  key={c.key}
                  onClick={() => handleSort(c.key)}
                  className="px-3 py-2.5 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider cursor-pointer hover:text-white select-none"
                >
                  {c.label} {sortKey === c.key ? (sortDir === "asc" ? "↑" : "↓") : ""}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {paged.map((r) => (
              <tr key={r.id} className="hover:bg-slate-800/50 transition-colors">
                {cols.map((c) => (
                  <td key={c.key} className="px-3 py-2 text-slate-300 whitespace-nowrap">
                    {c.fmt
                      ? c.fmt(r[c.key] as number)
                      : String(r[c.key] ?? "—")}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {totalPages > 1 && (
        <div className="flex justify-center gap-2">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              onClick={() => setPage(p)}
              className={`w-8 h-8 rounded text-sm ${
                p === page ? "bg-blue-600 text-white" : "bg-slate-700 text-slate-400 hover:bg-slate-600"
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
