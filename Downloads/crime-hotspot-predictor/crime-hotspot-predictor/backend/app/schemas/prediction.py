"""
schemas/prediction.py — Pydantic schemas for ML prediction endpoint.
"""

from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime


class PredictRequest(BaseModel):
    """Input for POST /api/predict — predict crime risk at a location."""
    latitude:    float  = Field(..., ge=-90,  le=90)
    longitude:   float  = Field(..., ge=-180, le=180)
    hour:        int    = Field(..., ge=0, le=23)
    day_of_week: int    = Field(..., ge=0, le=6)   # 0=Monday
    is_weekend:  bool   = False
    crime_type:  Optional[str] = None


class PredictResponse(BaseModel):
    latitude:     float
    longitude:    float
    risk_score:   float          # 0.0 – 1.0
    risk_level:   str            # low / medium / high
    confidence:   float          # model confidence %
    predicted_types: List[str]   # most likely crime types
    nearby_hotspots: int         # number of hotspots within 1 km
    timestamp:    datetime


class BatchPredictRequest(BaseModel):
    locations: List[PredictRequest]


class BatchPredictResponse(BaseModel):
    total:   int
    results: List[PredictResponse]
