import os
import io
import csv
from datetime import datetime, timezone
from contextlib import asynccontextmanager
from typing import List

import httpx
import pandas as pd
from fastapi import FastAPI, HTTPException, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware

from app.schemas import (
    HouseFeatures,
    EstimateRequest,
    BatchEstimateRequest,
    EstimateResult,
    BatchEstimateResponse,
    ModelInfoResponse,
    HealthResponse,
)

ML_API_URL = os.getenv("ML_API_URL", "http://localhost:8000")

http_client: httpx.AsyncClient = None


@asynccontextmanager
async def lifespan(app: FastAPI):
    global http_client
    http_client = httpx.AsyncClient(base_url=ML_API_URL, timeout=30.0)
    yield
    await http_client.aclose()


app = FastAPI(
    title="Property Estimator API",
    description="Python/FastAPI backend for the Property Value Estimator app. Validates inputs and proxies to the ML model.",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


async def call_ml_predict(houses: List[HouseFeatures]) -> List[float]:
    payload = {
        "houses": [h.model_dump() for h in houses]
    }
    try:
        resp = await http_client.post("/predict", json=payload)
        resp.raise_for_status()
    except httpx.HTTPStatusError as e:
        raise HTTPException(status_code=502, detail=f"ML API error: {e.response.text}")
    except httpx.RequestError as e:
        raise HTTPException(status_code=503, detail=f"ML API unreachable: {str(e)}")

    data = resp.json()
    return [p["predicted_price"] for p in data["predictions"]]


@app.get("/health", response_model=HealthResponse, tags=["System"])
async def health():
    ml_ok = False
    try:
        r = await http_client.get("/health", timeout=5.0)
        ml_ok = r.status_code == 200
    except Exception:
        pass
    return HealthResponse(
        status="ok",
        ml_api_reachable=ml_ok,
        timestamp=datetime.now(timezone.utc).isoformat(),
    )


@app.post("/estimate", response_model=EstimateResult, tags=["Estimation"])
async def estimate_single(request: EstimateRequest):
    """Predict price for a single property."""
    prices = await call_ml_predict([request.house])
    return EstimateResult(predicted_price=round(prices[0], 2), input_features=request.house)


@app.post("/estimate/batch", response_model=BatchEstimateResponse, tags=["Estimation"])
async def estimate_batch(request: BatchEstimateRequest):
    """Predict prices for multiple properties."""
    prices = await call_ml_predict(request.houses)
    results = [
        EstimateResult(predicted_price=round(p, 2), input_features=h)
        for h, p in zip(request.houses, prices)
    ]
    return BatchEstimateResponse(predictions=results, count=len(results))


@app.post("/estimate/csv", response_model=BatchEstimateResponse, tags=["Estimation"])
async def estimate_csv(file: UploadFile = File(...)):
    """Upload a CSV file and get batch predictions."""
    content = await file.read()
    try:
        df = pd.read_csv(io.BytesIO(content))
        required = ["square_footage", "bedrooms", "bathrooms", "year_built",
                    "lot_size", "distance_to_city_center", "school_rating"]
        missing = [c for c in required if c not in df.columns]
        if missing:
            raise HTTPException(status_code=422, detail=f"Missing columns: {missing}")
        houses = [HouseFeatures(**row) for row in df[required].to_dict(orient="records")]
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=422, detail=f"CSV parse error: {str(e)}")

    prices = await call_ml_predict(houses)
    results = [
        EstimateResult(predicted_price=round(p, 2), input_features=h)
        for h, p in zip(houses, prices)
    ]
    return BatchEstimateResponse(predictions=results, count=len(results))


@app.get("/model-info", response_model=ModelInfoResponse, tags=["Model"])
async def model_info():
    """Return ML model coefficients and performance metrics."""
    try:
        resp = await http_client.get("/model-info")
        resp.raise_for_status()
    except Exception as e:
        raise HTTPException(status_code=503, detail=str(e))
    return resp.json()
