"use client";
import useSWR from "swr";
import { CorrelationEntry } from "@/lib/types";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, ReferenceLine } from "recharts";

const fetcher = (url: string) => fetch(url).then((r) => r.json());

export default function CorrelationChart() {
  const { data, isLoading } = useSWR<CorrelationEntry[]>("/api/market/correlations", fetcher);

  if (isLoading) return <div className="h-48 bg-slate-700/30 rounded-lg animate-pulse" />;
  if (!data || !Array.isArray(data) || data.length === 0) return <div className="h-48 flex items-center justify-center text-slate-500 text-sm">Market API unavailable</div>;

  const sorted = [...data].sort((a, b) => Math.abs(b.correlationWithPrice) - Math.abs(a.correlationWithPrice));

  return (
    <div>
      <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-3">
        Feature Correlation with Price
      </h3>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={sorted} layout="vertical" margin={{ top: 0, right: 20, left: 80, bottom: 0 }}>
          <XAxis type="number" domain={[-1, 1]} tick={{ fill: "#94a3b8", fontSize: 11 }} tickFormatter={(v) => v.toFixed(1)} />
          <YAxis type="category" dataKey="feature" tick={{ fill: "#94a3b8", fontSize: 11 }} width={80} />
          <Tooltip
            contentStyle={{ backgroundColor: "#1e293b", border: "1px solid #334155", borderRadius: 8 }}
            formatter={(v) => [Number(v).toFixed(4), "Correlation"]}
          />
          <ReferenceLine x={0} stroke="#475569" />
          <Bar dataKey="correlationWithPrice" radius={[0, 4, 4, 0]}>
            {sorted.map((e, i) => (
              <Cell key={i} fill={e.correlationWithPrice >= 0 ? "#3b82f6" : "#ef4444"} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
      <p className="text-xs text-slate-500 mt-2">Blue = positive correlation, Red = negative correlation</p>
    </div>
  );
}
