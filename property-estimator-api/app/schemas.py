from pydantic import BaseModel, Field
from typing import List, Optional


class HouseFeatures(BaseModel):
    square_footage: float = Field(..., gt=0, description="Total square footage", example=1850)
    bedrooms: int = Field(..., ge=1, le=20, description="Number of bedrooms", example=3)
    bathrooms: float = Field(..., gt=0, le=20, description="Number of bathrooms", example=2.0)
    year_built: int = Field(..., ge=1800, le=2100, description="Year built", example=1998)
    lot_size: float = Field(..., gt=0, description="Lot size in sq ft", example=7500)
    distance_to_city_center: float = Field(..., ge=0, description="Distance to city center (miles)", example=5.6)
    school_rating: float = Field(..., ge=0, le=10, description="School rating (0-10)", example=8.2)


class EstimateRequest(BaseModel):
    house: HouseFeatures


class BatchEstimateRequest(BaseModel):
    houses: List[HouseFeatures] = Field(..., min_length=1)


class EstimateResult(BaseModel):
    predicted_price: float
    input_features: HouseFeatures


class BatchEstimateResponse(BaseModel):
    predictions: List[EstimateResult]
    count: int


class ModelInfoResponse(BaseModel):
    model_type: str
    intercept: float
    coefficients: list
    metrics: dict
    feature_names: List[str]
    trained_at: str


class HealthResponse(BaseModel):
    status: str
    ml_api_reachable: bool
    timestamp: str
