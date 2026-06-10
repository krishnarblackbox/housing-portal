"use client";
import useSWR from "swr";
import { TrendPoint } from "@/lib/types";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

const fetcher = (url: string) => fetch(url).then((r) => r.json());

export default function PriceTrendChart() {
  const { data, isLoading } = useSWR<TrendPoint[]>("/api/market/trends", fetcher);

  if (isLoading) return <div className="h-48 bg-slate-700/30 rounded-lg animate-pulse" />;
  if (!data || !Array.isArray(data) || data.length === 0) return <div className="h-48 flex items-center justify-center text-slate-500 text-sm">Market API unavailable</div>;

  return (
    <div>
      <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-3">
        Average Price by Year Built
      </h3>
      <ResponsiveContainer width="100%" height={220}>
        <LineChart data={data} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
          <XAxis dataKey="label" tick={{ fill: "#94a3b8", fontSize: 11 }} />
          <YAxis tick={{ fill: "#94a3b8", fontSize: 11 }} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
          <Tooltip
            contentStyle={{ backgroundColor: "#1e293b", border: "1px solid #334155", borderRadius: 8 }}
            formatter={(v) => [`${Number(v).toLocaleString()}`, "Avg Price"]}
          />
          <Line type="monotone" dataKey="averagePrice" stroke="#3b82f6" strokeWidth={2} dot={{ fill: "#3b82f6", r: 4 }} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
