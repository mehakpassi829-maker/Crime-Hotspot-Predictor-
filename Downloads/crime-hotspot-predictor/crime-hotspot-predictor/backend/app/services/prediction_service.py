"""
services/prediction_service.py — Orchestrates ML prediction pipeline.
services/gis_service.py        — Spatial query helpers using GeoPandas.
"""

from datetime import datetime
from typing import List, Optional
from sqlalchemy.orm import Session

from app.ml.random_forest import predict_risk
from app.ml.preprocessor  import prepare_predict_input, geocode_location
from app.schemas.prediction import PredictRequest, PredictResponse


# ══════════════════════════════════════════════════════════════════════════════
#  PREDICTION SERVICE
# ══════════════════════════════════════════════════════════════════════════════

def predict_single(request: PredictRequest, db: Session) -> PredictResponse:
    """
    Run the RF model on a single location+time request.
    Also queries the DB to count nearby hotspots within 1 km.
    """
    fv = prepare_predict_input(
        lat         = request.latitude,
        lng         = request.longitude,
        hour        = request.hour,
        day_of_week = request.day_of_week,
        is_weekend  = request.is_weekend,
        crime_type  = request.crime_type,
    )

    result = predict_risk(fv)

    # Count crimes within ~1 km radius (rough lat/lng delta)
    nearby = count_nearby_crimes(db, request.latitude, request.longitude, radius_deg=0.009)

    return PredictResponse(
        latitude         = request.latitude,
        longitude        = request.longitude,
        risk_score       = result["risk_score"],
        risk_level       = result["risk_level"],
        confidence       = result["confidence"],
        predicted_types  = result["predicted_types"],
        nearby_hotspots  = nearby,
        timestamp        = datetime.utcnow(),
    )


def count_nearby_crimes(db: Session, lat: float, lng: float, radius_deg: float = 0.009) -> int:
    """Approximate spatial count — counts crimes within a bounding box."""
    from app.models.crime import Crime
    from sqlalchemy import and_
    return (
        db.query(Crime)
        .filter(
            and_(
                Crime.latitude.between(lat - radius_deg, lat + radius_deg),
                Crime.longitude.between(lng - radius_deg, lng + radius_deg),
            )
        )
        .count()
    )


# ══════════════════════════════════════════════════════════════════════════════
#  GIS SERVICE
# ══════════════════════════════════════════════════════════════════════════════

def get_heatmap_data(db: Session, filters: Optional[dict] = None) -> List[dict]:
    """
    Return lightweight [lat, lng, weight] records for Leaflet.heat.
    Weight is derived from severity (low=0.3, medium=0.6, high=1.0).
    """
    from app.models.crime import Crime

    query = db.query(
        Crime.latitude,
        Crime.longitude,
        Crime.severity,
    )

    if filters:
        if filters.get("crime_type"):
            query = query.filter(Crime.crime_type == filters["crime_type"])
        if filters.get("time_period"):
            query = query.filter(Crime.time_period == filters["time_period"])
        if filters.get("borough"):
            query = query.filter(Crime.borough == filters["borough"])
        if filters.get("is_weekend") is not None:
            query = query.filter(Crime.is_weekend == filters["is_weekend"])

    weight_map = {"low": 0.3, "medium": 0.6, "high": 1.0}
    records = query.all()

    return [
        {
            "lat":    r.latitude,
            "lng":    r.longitude,
            "weight": weight_map.get(r.severity, 0.5),
        }
        for r in records
    ]


def filter_crimes_by_area(
    db:        Session,
    center_lat: float,
    center_lng: float,
    radius_km:  float = 10.0,
) -> List[dict]:
    """
    Return crimes within a circular area (bounding-box approximation).
    1 degree ≈ 111 km latitude, ≈ 85 km longitude at NYC latitude.
    """
    from app.models.crime import Crime
    from sqlalchemy import and_

    lat_delta = radius_km / 111.0
    lng_delta = radius_km / 85.0

    crimes = (
        db.query(Crime)
        .filter(
            and_(
                Crime.latitude.between(center_lat - lat_delta, center_lat + lat_delta),
                Crime.longitude.between(center_lng - lng_delta, center_lng + lng_delta),
            )
        )
        .all()
    )

    return [
        {
            "latitude":    c.latitude,
            "longitude":   c.longitude,
            "crime_type":  c.crime_type,
            "severity":    c.severity,
            "borough":     c.borough,
            "neighborhood": c.neighborhood,
            "occurred_at": c.occurred_at,
            "is_weekend":  c.is_weekend,
        }
        for c in crimes
    ]
