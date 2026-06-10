export interface HouseFeatures {
  square_footage: number;
  bedrooms: number;
  bathrooms: number;
  year_built: number;
  lot_size: number;
  distance_to_city_center: number;
  school_rating: number;
}

export interface EstimateResult {
  predicted_price: number;
  input_features: HouseFeatures;
}

export interface BatchEstimateResponse {
  predictions: EstimateResult[];
  count: number;
}

export interface ModelCoefficient {
  feature: string;
  coefficient: number;
  description: string;
}

export interface ModelMetrics {
  r2_score: number;
  mae: number;
  rmse: number;
  training_samples: number;
  test_samples: number;
}

export interface ModelInfo {
  model_type: string;
  intercept: number;
  coefficients: ModelCoefficient[];
  metrics: ModelMetrics;
  feature_names: string[];
  trained_at: string;
}

export interface MarketSummary {
  totalProperties: number;
  averagePrice: number;
  medianPrice: number;
  minPrice: number;
  maxPrice: number;
  averageSquareFootage: number;
  averageSchoolRating: number;
  minYearBuilt: number;
  maxYearBuilt: number;
}

export interface PriceBucket {
  label: string;
  min: number;
  max: number;
  count: number;
}

export interface TrendPoint {
  label: string;
  averagePrice: number;
  count: number;
}

export interface CorrelationEntry {
  feature: string;
  correlationWithPrice: number;
}

export interface PropertyRecord {
  id: number;
  squareFootage: number;
  bedrooms: number;
  bathrooms: number;
  yearBuilt: number;
  lotSize: number;
  distanceToCityCenter: number;
  schoolRating: number;
  price: number;
}

export interface WhatIfResult {
  predicted_price: number;
  market_average: number;
  market_median: number;
  vs_average_pct: number;
}
