"use client";
import { useState } from "react";
import EstimatorForm from "@/components/estimator/EstimatorForm";
import PredictionResult from "@/components/estimator/PredictionResult";
import HistoryPanel from "@/components/estimator/HistoryPanel";
import ComparePanel from "@/components/estimator/ComparePanel";
import { useEstimatorStore } from "@/lib/store";
import { HouseFeatures, EstimateResult } from "@/lib/types";

type Tab = "form" | "history" | "compare";

export default function EstimatorPage() {
  const [tab, setTab] = useState<Tab>("form");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<EstimateResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { addToHistory, addToCompare } = useEstimatorStore();

  const handleSubmit = async (data: HouseFeatures) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/estimator/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ houses: [data] }),
      });
      if (!res.ok) throw new Error(`API error ${res.status}`);
      const json = await res.json();
      const prediction: EstimateResult = json.predictions[0];
      setResult(prediction);
      addToHistory(prediction);
    } catch (e: any) {
      setError(e.message || "Prediction failed");
    } finally {
      setLoading(false);
    }
  };

  const tabs: { id: Tab; label: string }[] = [
    { id: "form", label: "Estimator" },
    { id: "history", label: "History" },
    { id: "compare", label: "Compare" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Property Value Estimator</h1>
        <p className="text-slate-400 text-sm mt-1">
          Powered by Python / FastAPI · Linear Regression Model
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-slate-800 p-1 rounded-lg w-fit">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
              tab === t.id ? "bg-blue-600 text-white" : "text-slate-400 hover:text-white"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "form" && (
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6">
            <h2 className="text-base font-semibold text-white mb-4">Property Details</h2>
            <EstimatorForm onSubmit={handleSubmit} loading={loading} />
            {error && (
              <div className="mt-4 bg-red-900/30 border border-red-700 rounded-lg p-3 text-red-400 text-sm">
                {error}
              </div>
            )}
          </div>

          <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6">
            <h2 className="text-base font-semibold text-white mb-4">Prediction Result</h2>
            {result ? (
              <PredictionResult result={result} onAddToCompare={() => { addToCompare(result); setTab("compare"); }} />
            ) : (
              <div className="flex items-center justify-center h-48 text-slate-500 text-sm">
                Fill in the form and click Predict Price
              </div>
            )}
          </div>
        </div>
      )}

      {tab === "history" && (
        <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6">
          <HistoryPanel />
        </div>
      )}

      {tab === "compare" && (
        <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6">
          <ComparePanel />
        </div>
      )}
    </div>
  );
}
