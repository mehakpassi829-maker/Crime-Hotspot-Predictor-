"""
api/routes/hotspots.py — K-Means hotspot detection endpoints.
"""

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import Optional

from app.db.database             import get_db
from app.schemas.hotspot         import HotspotDetectRequest
from app.ml.kmeans_cluster       import detect_hotspots
from app.services.crime_service  import get_all_as_dicts
from app.services.prediction_service import filter_crimes_by_area
from app.ml.preprocessor         import geocode_location

router = APIRouter(prefix="/api/hotspots", tags=["Hotspots"])


@router.get("")
def list_hotspots(
    risk_level: Optional[str] = Query(None),
    borough:    Optional[str] = Query(None),
    db: Session = Depends(get_db),
):
    """Return stored hotspots; auto-detects if table is empty."""
    from app.models.hotspot import Hotspot

    query = db.query(Hotspot)
    if risk_level:
        query = query.filter(Hotspot.risk_level == risk_level)
    if borough:
        query = query.filter(Hotspot.borough == borough)

    hotspots = query.order_by(Hotspot.crime_count.desc()).all()

    if not hotspots:
        crimes   = get_all_as_dicts(db)
        detected = detect_hotspots(crimes, k=8)
        _save_hotspots(db, detected)
        hotspots = db.query(Hotspot).order_by(Hotspot.crime_count.desc()).all()

    return {
        "total": len(hotspots),
        "data": [
            {
                "id":             h.id,
                "cluster_id":     h.cluster_id,
                "center_lat":     h.center_lat,
                "center_lng":     h.center_lng,
                "radius_m":       h.radius_m,
                "risk_level":     h.risk_level,
                "crime_count":    h.crime_count,
                "area_name":      h.area_name,
                "borough":        h.borough,
                "dominant_crime": h.dominant_crime,
            }
            for h in hotspots
        ],
    }


@router.post("/detect")
async def detect(payload: HotspotDetectRequest, db: Session = Depends(get_db)):
    """Run K-Means clustering and persist results."""
    if payload.location:
        coords = await geocode_location(payload.location)
        if coords:
            payload.lat, payload.lng = coords

    if payload.lat and payload.lng:
        crimes = filter_crimes_by_area(db, payload.lat, payload.lng, payload.radius_km or 10.0)
    else:
        crimes = get_all_as_dicts(db)

    if len(crimes) < payload.k:
        return {"message": f"Not enough crimes ({len(crimes)}) for {payload.k} clusters.", "hotspots": []}

    detected = detect_hotspots(crimes, k=payload.k, retrain=True)

    from app.models.hotspot import Hotspot
    db.query(Hotspot).delete()
    _save_hotspots(db, detected)

    return {"message": f"Detected {len(detected)} hotspots", "hotspots": detected}


def _save_hotspots(db: Session, hotspots: list):
    from app.models.hotspot import Hotspot
    for h in hotspots:
        db.add(Hotspot(**{k: v for k, v in h.items() if k != "id"}))
    db.commit()
