"use client";
import { useState } from "react";
import SummaryCards from "@/components/market/SummaryCards";
import PriceDistributionChart from "@/components/market/PriceDistributionChart";
import PriceTrendChart from "@/components/market/PriceTrendChart";
import CorrelationChart from "@/components/market/CorrelationChart";
import PropertyTable from "@/components/market/PropertyTable";
import WhatIfTool from "@/components/market/WhatIfTool";
import FilterPanel from "@/components/market/FilterPanel";

type Tab = "overview" | "data" | "whatif";

export default function MarketPage() {
  const [tab, setTab] = useState<Tab>("overview");

  const tabs: { id: Tab; label: string }[] = [
    { id: "overview", label: "Overview" },
    { id: "data", label: "Data Explorer" },
    { id: "whatif", label: "What-If Analysis" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Property Market Analysis</h1>
        <p className="text-slate-400 text-sm mt-1">
          Powered by Java 21 / Spring Boot · Cached market intelligence
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-slate-800 p-1 rounded-lg w-fit">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
              tab === t.id ? "bg-emerald-600 text-white" : "text-slate-400 hover:text-white"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "overview" && (
        <div className="space-y-6">
          <SummaryCards />
          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-slate-800 border border-slate-700 rounded-2xl p-5">
              <PriceDistributionChart />
            </div>
            <div className="bg-slate-800 border border-slate-700 rounded-2xl p-5">
              <PriceTrendChart />
            </div>
          </div>
          <div className="bg-slate-800 border border-slate-700 rounded-2xl p-5">
            <CorrelationChart />
          </div>
        </div>
      )}

      {tab === "data" && (
        <div className="space-y-4">
          <FilterPanel />
          <div className="bg-slate-800 border border-slate-700 rounded-2xl p-5">
            <PropertyTable />
          </div>
        </div>
      )}

      {tab === "whatif" && (
        <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6">
          <WhatIfTool />
        </div>
      )}
    </div>
  );
}
