"use client";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { WhatIfResult } from "@/lib/types";

interface FormData {
  squareFootage: number;
  bedrooms: number;
  bathrooms: number;
  yearBuilt: number;
  lotSize: number;
  distanceToCityCenter: number;
  schoolRating: number;
}

export default function WhatIfTool() {
  const [result, setResult] = useState<WhatIfResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { register, handleSubmit } = useForm<FormData>({
    defaultValues: { squareFootage: 1800, bedrooms: 3, bathrooms: 2, yearBuilt: 2000, lotSize: 7500, distanceToCityCenter: 5, schoolRating: 8 },
  });

  const onSubmit = async (raw: FormData) => {
    const data = {
      squareFootage: Number(raw.squareFootage),
      bedrooms: Number(raw.bedrooms),
      bathrooms: Number(raw.bathrooms),
      yearBuilt: Number(raw.yearBuilt),
      lotSize: Number(raw.lotSize),
      distanceToCityCenter: Number(raw.distanceToCityCenter),
      schoolRating: Number(raw.schoolRating),
    };
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/market/whatif", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("What-if analysis failed");
      setResult(await res.json());
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  };

  const fields: { name: keyof FormData; label: string; step: string }[] = [
    { name: "squareFootage", label: "Sq Footage", step: "1" },
    { name: "bedrooms", label: "Bedrooms", step: "1" },
    { name: "bathrooms", label: "Bathrooms", step: "0.5" },
    { name: "yearBuilt", label: "Year Built", step: "1" },
    { name: "lotSize", label: "Lot Size", step: "1" },
    { name: "distanceToCityCenter", label: "Distance (mi)", step: "0.1" },
    { name: "schoolRating", label: "School Rating", step: "0.1" },
  ];

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">What-If Analysis</h3>
      <p className="text-xs text-slate-500">Adjust property features to see how they affect the predicted price vs market averages.</p>
      <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {fields.map((f) => (
          <div key={f.name}>
            <label className="block text-xs text-slate-400 mb-1">{f.label}</label>
            <input
              {...register(f.name)}
              type="number"
              step={f.step}
              className="w-full bg-slate-700 border border-slate-600 rounded-lg px-2 py-1.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
        ))}
        <div className="flex items-end">
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-semibold py-1.5 rounded-lg text-sm transition-colors"
          >
            {loading ? "..." : "Analyse"}
          </button>
        </div>
      </form>

      {error && <p className="text-red-400 text-sm">{error}</p>}

      {result && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-2">
          {[
            { label: "Predicted Price", value: `$${result.predicted_price.toLocaleString("en-US", { maximumFractionDigits: 0 })}`, color: "text-emerald-400" },
            { label: "Market Average", value: `$${result.market_average.toLocaleString("en-US", { maximumFractionDigits: 0 })}`, color: "text-slate-300" },
            { label: "Market Median", value: `$${result.market_median.toLocaleString("en-US", { maximumFractionDigits: 0 })}`, color: "text-slate-300" },
            {
              label: "vs Average",
              value: `${result.vs_average_pct > 0 ? "+" : ""}${result.vs_average_pct}%`,
              color: result.vs_average_pct >= 0 ? "text-emerald-400" : "text-red-400",
            },
          ].map((c) => (
            <div key={c.label} className="bg-slate-700/50 rounded-lg p-3 text-center">
              <p className="text-xs text-slate-500">{c.label}</p>
              <p className={`text-lg font-bold mt-1 ${c.color}`}>{c.value}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
