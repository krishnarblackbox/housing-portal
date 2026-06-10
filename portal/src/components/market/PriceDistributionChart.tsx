"use client";
import useSWR from "swr";
import { PriceBucket } from "@/lib/types";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";

const fetcher = (url: string) => fetch(url).then((r) => r.json());

export default function PriceDistributionChart() {
  const { data, isLoading } = useSWR<PriceBucket[]>("/api/market/distribution", fetcher);

  if (isLoading) return <div className="h-48 bg-slate-700/30 rounded-lg animate-pulse" />;
  if (!data || !Array.isArray(data) || data.length === 0) return <div className="h-48 flex items-center justify-center text-slate-500 text-sm">Market API unavailable</div>;

  return (
    <div>
      <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-3">Price Distribution</h3>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={data} margin={{ top: 0, right: 0, left: -10, bottom: 60 }}>
          <XAxis dataKey="label" tick={{ fill: "#94a3b8", fontSize: 10 }} angle={-35} textAnchor="end" interval={0} />
          <YAxis tick={{ fill: "#94a3b8", fontSize: 11 }} allowDecimals={false} />
          <Tooltip
            contentStyle={{ backgroundColor: "#1e293b", border: "1px solid #334155", borderRadius: 8 }}
            formatter={(v) => [Number(v), "Properties"]}
          />
          <Bar dataKey="count" radius={[4, 4, 0, 0]}>
            {data.map((_, i) => <Cell key={i} fill={`hsl(${200 + i * 15}, 70%, 55%)`} />)}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
