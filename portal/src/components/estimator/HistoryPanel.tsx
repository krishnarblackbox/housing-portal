"use client";
import { useEstimatorStore } from "@/lib/store";

export default function HistoryPanel() {
  const { history, clearHistory } = useEstimatorStore();

  const safeHistory = Array.isArray(history)
    ? history.filter((h) => h && typeof h.predicted_price === "number" && h.input_features)
    : [];

  if (safeHistory.length === 0) {
    return (
      <div className="text-center py-8 text-slate-500 text-sm">
        No predictions yet. Submit the form to see history.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex justify-between items-center">
        <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">
          Recent Predictions ({safeHistory.length})
        </h3>
        <button onClick={clearHistory} className="text-xs text-red-400 hover:text-red-300">
          Clear all
        </button>
      </div>
      <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
        {safeHistory.map((item, i) => (
          <div key={i} className="bg-slate-700/50 rounded-lg p-3 flex justify-between items-center">
            <div>
              <p className="text-white font-semibold text-sm">
                ${item.predicted_price.toLocaleString("en-US", { maximumFractionDigits: 0 })}
              </p>
              <p className="text-slate-400 text-xs mt-0.5">
                {item.input_features.bedrooms ?? "?"}bd ·{" "}
                {item.input_features.bathrooms ?? "?"}ba ·{" "}
                {(item.input_features.square_footage ?? 0).toLocaleString()} sqft
              </p>
            </div>
            <span className="text-slate-500 text-xs">
              {item.timestamp ? new Date(item.timestamp).toLocaleTimeString() : ""}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
