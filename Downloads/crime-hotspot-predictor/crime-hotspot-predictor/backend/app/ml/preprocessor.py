"""
ml/preprocessor.py — Data cleaning, feature engineering, and geocoding utilities.
Called by both the training pipeline and prediction service.
"""

import pandas as pd
import numpy as np
import httpx
from typing import Optional, Tuple
from app.config import settings


# ── Feature engineering ─────────────────────────────────────────────────────

def engineer_features(df: pd.DataFrame) -> pd.DataFrame:
    """
    Clean raw crime data and create model-ready features.
    Expects columns: latitude, longitude, occurred_at, crime_type, severity, is_weekend
    """
    df = df.copy()

    # Drop rows with missing coordinates
    df = df.dropna(subset=["latitude", "longitude"])

    # Clip coordinates to sane ranges
    df = df[(df["latitude"].between(-90, 90)) & (df["longitude"].between(-180, 180))]

    # Parse timestamps if they're strings
    if "occurred_at" in df.columns and df["occurred_at"].dtype == object:
        df["occurred_at"] = pd.to_datetime(df["occurred_at"], errors="coerce")

    df = df.dropna(subset=["occurred_at"])

    # ── Temporal features ─────────────────────────────────────────────
    df["hour"]        = df["occurred_at"].dt.hour
    df["month"]       = df["occurred_at"].dt.month
    df["day_of_week"] = df["occurred_at"].dt.dayofweek   # 0=Monday
    df["is_weekend"]  = df["day_of_week"].isin([5, 6]).astype(int)

    # Cyclical encoding for hour (prevents 23 and 0 being far apart)
    df["hour_sin"]  = np.sin(2 * np.pi * df["hour"] / 24)
    df["hour_cos"]  = np.cos(2 * np.pi * df["hour"] / 24)
    df["month_sin"] = np.sin(2 * np.pi * df["month"] / 12)
    df["month_cos"] = np.cos(2 * np.pi * df["month"] / 12)

    # ── Crime type encoding ───────────────────────────────────────────
    crime_order = {"Theft": 0, "Vandalism": 1, "Drug Offense": 2,
                   "Burglary": 3, "Robbery": 4, "Assault": 5}
    df["crime_severity_num"] = df["crime_type"].map(crime_order).fillna(0)

    severity_map = {"low": 0, "medium": 1, "high": 2}
    df["severity_num"] = df["severity"].map(severity_map).fillna(1)

    return df


def get_feature_columns() -> list:
    """Return the ordered list of feature columns the ML models expect."""
    return [
        "latitude",
        "longitude",
        "hour_sin",
        "hour_cos",
        "month_sin",
        "month_cos",
        "day_of_week",
        "is_weekend",
        "crime_severity_num",
        "severity_num",
    ]


def prepare_predict_input(
    lat: float,
    lng: float,
    hour: int,
    day_of_week: int,
    is_weekend: bool,
    crime_type: Optional[str] = None,
    severity: Optional[str] = None,
) -> np.ndarray:
    """
    Convert a single prediction request into a numpy feature vector.
    Returns shape (1, n_features) ready for model.predict().
    """
    import math
    month = 6   # default to mid-year when month not provided

    crime_order = {"Theft": 0, "Vandalism": 1, "Drug Offense": 2,
                   "Burglary": 3, "Robbery": 4, "Assault": 5}
    severity_map = {"low": 0, "medium": 1, "high": 2}

    features = np.array([[
        lat,
        lng,
        math.sin(2 * math.pi * hour   / 24),
        math.cos(2 * math.pi * hour   / 24),
        math.sin(2 * math.pi * month  / 12),
        math.cos(2 * math.pi * month  / 12),
        day_of_week,
        int(is_weekend),
        crime_order.get(crime_type or "Theft", 0),
        severity_map.get(severity or "medium", 1),
    ]])
    return features


# ── Geocoding ────────────────────────────────────────────────────────────────

async def geocode_location(location: str) -> Optional[Tuple[float, float]]:
    """
    Geocode a free-text location string using OSM Nominatim (free API).
    Returns (latitude, longitude) or None on failure.
    """
    url = f"{settings.GEOCODING_API_URL}/search"
    params = {
        "q":      location,
        "format": "json",
        "limit":  1,
    }
    headers = {"User-Agent": "CrimeHotspotPredictor/1.0"}

    try:
        async with httpx.AsyncClient(timeout=5.0) as client:
            resp = await client.get(url, params=params, headers=headers)
            resp.raise_for_status()
            results = resp.json()
            if results:
                return float(results[0]["lat"]), float(results[0]["lon"])
    except Exception:
        pass
    return None
