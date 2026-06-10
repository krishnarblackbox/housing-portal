"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { EstimateResult, HouseFeatures } from "./types";

interface EstimatorStore {
  history: Array<EstimateResult & { timestamp: string }>;
  addToHistory: (result: EstimateResult) => void;
  clearHistory: () => void;
  compareList: EstimateResult[];
  addToCompare: (result: EstimateResult) => void;
  removeFromCompare: (index: number) => void;
  clearCompare: () => void;
}

export const useEstimatorStore = create<EstimatorStore>()(
  persist(
    (set) => ({
      history: [],
      addToHistory: (result) =>
        set((s) => ({
          history: [
            { ...result, timestamp: new Date().toISOString() },
            ...s.history.slice(0, 19),
          ],
        })),
      clearHistory: () => set({ history: [] }),
      compareList: [],
      addToCompare: (result) =>
        set((s) => ({
          compareList: s.compareList.length < 4 ? [...s.compareList, result] : s.compareList,
        })),
      removeFromCompare: (index) =>
        set((s) => ({ compareList: s.compareList.filter((_, i) => i !== index) })),
      clearCompare: () => set({ compareList: [] }),
    }),
    { name: "estimator-store" }
  )
);

interface MarketStore {
  filters: {
    bedrooms: number | null;
    minYear: number | null;
    maxYear: number | null;
    minPrice: number | null;
    maxPrice: number | null;
  };
  setFilter: (key: string, value: number | null) => void;
  resetFilters: () => void;
}

const defaultFilters = {
  bedrooms: null,
  minYear: null,
  maxYear: null,
  minPrice: null,
  maxPrice: null,
};

export const useMarketStore = create<MarketStore>()((set) => ({
  filters: defaultFilters,
  setFilter: (key, value) =>
    set((s) => ({ filters: { ...s.filters, [key]: value } })),
  resetFilters: () => set({ filters: defaultFilters }),
}));
