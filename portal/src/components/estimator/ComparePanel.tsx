"use client";
import { useEstimatorStore } from "@/lib/store";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from "recharts";

const COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444"];

export default function ComparePanel() {
  const { compareList, removeFromCompare, clearCompare } = useEstimatorStore();

  if (compareList.length === 0) {
    return (
      <div className="text-center py-8 text-slate-500 text-sm">
        Add predictions to compare them side-by-side.
      </div>
    );
  }

  const chartData = [
    { metric: "Price ($k)", ...Object.fromEntries(compareList.map((r, i) => [`Prop ${i + 1}`, r.predicted_price / 1000])) },
    { metric: "Sq Ft", ...Object.fromEntries(compareList.map((r, i) => [`Prop ${i + 1}`, r.input_features.square_footage])) },
    { metric: "School", ...Object.fromEntries(compareList.map((r, i) => [`Prop ${i + 1}`, r.input_features.school_rating * 10000])) },
  ];

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">
          Comparing {compareList.length} Properties
        </h3>
        <button onClick={clearCompare} className="text-xs text-red-400 hover:text-red-300">Clear</button>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-700">
              <th className="text-left py-2 text-slate-400 font-medium">Feature</th>
              {compareList.map((_, i) => (
                <th key={i} className="text-right py-2 px-2">
                  <span style={{ color: COLORS[i] }}>Prop {i + 1}</span>
                  <button onClick={() => removeFromCompare(i)} className="ml-2 text-slate-600 hover:text-red-400 text-xs">✕</button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {[
              { key: "predicted_price", label: "Predicted Price", fmt: (v: number) => `$${v.toLocaleString("en-US", { maximumFractionDigits: 0 })}` },
              { key: "square_footage", label: "Square Footage", fmt: (v: number) => `${v.toLocaleString()} sqft` },
              { key: "bedrooms", label: "Bedrooms", fmt: (v: number) => v },
              { key: "bathrooms", label: "Bathrooms", fmt: (v: number) => v },
              { key: "year_built", label: "Year Built", fmt: (v: number) => v },
              { key: "school_rating", label: "School Rating", fmt: (v: number) => `${v}/10` },
            ].map((row) => (
              <tr key={row.key} className="border-b border-slate-800">
                <td className="py-2 text-slate-400">{row.label}</td>
                {compareList.map((r, i) => {
                  const val = row.key === "predicted_price" ? r.predicted_price : (r.input_features as any)[row.key];
                  return (
                    <td key={i} className="py-2 px-2 text-right text-white font-medium">
                      {row.fmt(val)}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Price comparison bar */}
      <div className="pt-2">
        <p className="text-xs text-slate-500 mb-2">Price comparison ($k)</p>
        <ResponsiveContainer width="100%" height={120}>
          <BarChart data={[{ name: "Price", ...Object.fromEntries(compareList.map((r, i) => [`Prop ${i + 1}`, Math.round(r.predicted_price / 1000)])) }]}>
            <XAxis dataKey="name" hide />
            <YAxis tick={{ fill: "#94a3b8", fontSize: 10 }} />
            <Tooltip contentStyle={{ backgroundColor: "#1e293b", border: "1px solid #334155", borderRadius: 8 }} />
            <Legend wrapperStyle={{ fontSize: 11 }} />
            {compareList.map((_, i) => (
              <Bar key={i} dataKey={`Prop ${i + 1}`} fill={COLORS[i]} radius={[4, 4, 0, 0]} />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
