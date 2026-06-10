"use client";
import { useMarketStore } from "@/lib/store";

export default function FilterPanel() {
  const { filters, setFilter, resetFilters } = useMarketStore();

  return (
    <div className="bg-slate-800 border border-slate-700 rounded-xl p-4 space-y-3">
      <div className="flex justify-between items-center">
        <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">Filters</h3>
        <button onClick={resetFilters} className="text-xs text-slate-500 hover:text-slate-300">Reset</button>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <div>
          <label className="block text-xs text-slate-400 mb-1">Bedrooms</label>
          <select
            value={filters.bedrooms ?? ""}
            onChange={(e) => setFilter("bedrooms", e.target.value ? Number(e.target.value) : null)}
            className="w-full bg-slate-700 border border-slate-600 rounded-lg px-2 py-1.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All</option>
            {[2, 3, 4].map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
        </div>
        {[
          { key: "minYear", label: "Min Year", placeholder: "1978" },
          { key: "maxYear", label: "Max Year", placeholder: "2015" },
          { key: "minPrice", label: "Min Price ($)", placeholder: "150000" },
          { key: "maxPrice", label: "Max Price ($)", placeholder: "450000" },
        ].map((f) => (
          <div key={f.key}>
            <label className="block text-xs text-slate-400 mb-1">{f.label}</label>
            <input
              type="number"
              placeholder={f.placeholder}
              value={(filters as any)[f.key] ?? ""}
              onChange={(e) => setFilter(f.key, e.target.value ? Number(e.target.value) : null)}
              className="w-full bg-slate-700 border border-slate-600 rounded-lg px-2 py-1.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder-slate-500"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
