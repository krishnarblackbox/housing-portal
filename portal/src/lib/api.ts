const ESTIMATOR = process.env.ESTIMATOR_API_URL || "http://localhost:8001";
const MARKET = process.env.MARKET_API_URL || "http://localhost:8080";

export const estimatorApi = {
  baseUrl: ESTIMATOR,
  predict: `${ESTIMATOR}/estimate`,
  predictBatch: `${ESTIMATOR}/estimate/batch`,
  modelInfo: `${ESTIMATOR}/model-info`,
};

export const marketApi = {
  baseUrl: MARKET,
  summary: `${MARKET}/api/market/summary`,
  distribution: `${MARKET}/api/market/distribution`,
  trends: `${MARKET}/api/market/trends`,
  correlations: `${MARKET}/api/market/correlations`,
  properties: `${MARKET}/api/market/properties`,
  whatif: `${MARKET}/api/market/whatif`,
  exportCsv: `${MARKET}/api/market/export/csv`,
};
