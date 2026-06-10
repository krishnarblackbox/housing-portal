"use client";
import { EstimateResult } from "@/lib/types";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";

interface Props {
  result: EstimateResult;
  onAddToCompare: () => void;
}

const FEATURE_LABELS: Record<string, string> = {
  square_footage: "Sq Footage",
  bedrooms: "Bedrooms",
  bathrooms: "Bathrooms",
  year_built: "Year Built",
  lot_size: "Lot Size",
  distance_to_city_center: "Distance (mi)",
  school_rating: "School Rating",
};

export default function PredictionResult({ result, onAddToCompare }: Props) {
  if (!result || typeof result.predicted_price !== "number" || !result.input_features) {
    return (
      <div className="flex items-center justify-center h-48 text-slate-500 text-sm">
        Invalid prediction result.
      </div>
    );
  }

  const chartData = Object.entries(result.input_features)
    .filter(([, v]) => v != null)
    .map(([k, v]) => ({
      name: FEATURE_LABELS[k] || k,
      value: Number(v),
    }));

  return (
    <div className="space-y-6">
      {/* Price Banner */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-800 rounded-xl p-6 text-center">
        <p className="text-blue-200 text-sm font-medium mb-1">Predicted Price</p>
        <p className="text-4xl font-bold text-white">
          ${result.predicted_price.toLocaleString("en-US", { maximumFractionDigits: 0 })}
        </p>
        <button
          onClick={onAddToCompare}
          className="mt-3 text-xs bg-white/20 hover:bg-white/30 text-white px-3 py-1 rounded-full transition-colors"
        >
          + Add to Comparison
        </button>
      </div>

      {/* Feature Table */}
      <div>
        <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-3">Input Features</h3>
        <div className="grid grid-cols-2 gap-2">
          {Object.entries(result.input_features).map(([k, v]) => (
            <div key={k} className="bg-slate-700/50 rounded-lg px-3 py-2 flex justify-between items-center">
              <span className="text-xs text-slate-400">{FEATURE_LABELS[k] || k}</span>
              <span className="text-sm font-medium text-white">{v ?? "—"}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Chart */}
      {chartData.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-3">Feature Values</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={chartData} margin={{ top: 0, right: 0, left: -20, bottom: 40 }}>
              <XAxis dataKey="name" tick={{ fill: "#94a3b8", fontSize: 10 }} angle={-35} textAnchor="end" />
              <YAxis tick={{ fill: "#94a3b8", fontSize: 10 }} />
              <Tooltip
                contentStyle={{ backgroundColor: "#1e293b", border: "1px solid #334155", borderRadius: 8 }}
                labelStyle={{ color: "#e2e8f0" }}
              />
              <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                {chartData.map((_, i) => (
                  <Cell key={i} fill={`hsl(${210 + i * 20}, 70%, 60%)`} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
