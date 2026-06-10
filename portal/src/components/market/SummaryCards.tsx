"use client";
import useSWR from "swr";
import { MarketSummary } from "@/lib/types";

const fetcher = (url: string) => fetch(url).then((r) => r.json());

const fmt = (n: number | undefined) => {
  if (n === undefined || n === null) return "—";
  return n >= 1000 ? `${(n / 1000).toFixed(0)}k` : `${n.toFixed(0)}`;
};

export default function SummaryCards() {
  const { data, error, isLoading } = useSWR<MarketSummary>("/api/market/summary", fetcher);

  if (isLoading) return <div className="grid grid-cols-2 md:grid-cols-4 gap-4">{Array(4).fill(0).map((_, i) => <div key={i} className="bg-slate-800 rounded-xl p-4 h-20 animate-pulse" />)}</div>;
  if (error || !data || typeof data !== "object" || !("averagePrice" in data)) return (
    <div className="bg-red-900/20 border border-red-800 rounded-xl p-4 text-red-400 text-sm">
      Market API unavailable — start the Java backend to see live data.
    </div>
  );

  const cards = [
    { label: "Avg Price", value: fmt(data.averagePrice), sub: "across all properties" },
    { label: "Median Price", value: fmt(data.medianPrice), sub: "50th percentile" },
    { label: "Price Range", value: `${fmt(data.minPrice)} – ${fmt(data.maxPrice)}`, sub: "min to max" },
    { label: "Properties", value: data.totalProperties.toString(), sub: `${data.minYearBuilt}–${data.maxYearBuilt}` },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {cards.map((c) => (
        <div key={c.label} className="bg-slate-800 border border-slate-700 rounded-xl p-4">
          <p className="text-xs text-slate-500 uppercase tracking-wider">{c.label}</p>
          <p className="text-xl font-bold text-white mt-1">{c.value}</p>
          <p className="text-xs text-slate-500 mt-0.5">{c.sub}</p>
        </div>
      ))}
    </div>
  );
}
