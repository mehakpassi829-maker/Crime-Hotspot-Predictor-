"""
schemas/hotspot.py — Pydantic schemas for hotspot API responses.
schemas/patrol_route.py — Pydantic schemas for patrol route responses.
"""

from pydantic import BaseModel
from typing import Optional, List, Dict, Any
from datetime import datetime


# ══════════════════════════════════════════════════
#  HOTSPOT SCHEMAS
# ══════════════════════════════════════════════════

class HotspotOut(BaseModel):
    id:             int
    cluster_id:     int
    center_lat:     float
    center_lng:     float
    radius_m:       Optional[float]
    risk_level:     str
    crime_count:    int
    area_name:      Optional[str]
    borough:        Optional[str]
    dominant_crime: Optional[str]
    created_at:     Optional[datetime]

    class Config:
        from_attributes = True


class HotspotListResponse(BaseModel):
    total: int
    data:  List[HotspotOut]


class HotspotDetectRequest(BaseModel):
    """Body for POST /api/hotspots/detect — trigger re-clustering."""
    k:           int   = 8     # number of clusters
    location:    Optional[str] = None
    lat:         Optional[float] = None
    lng:         Optional[float] = None
    radius_km:   Optional[float] = 10.0


# ══════════════════════════════════════════════════
#  PATROL ROUTE SCHEMAS
# ══════════════════════════════════════════════════

class PatrolStop(BaseModel):
    lat:        float
    lng:        float
    name:       str
    risk_level: Optional[str] = None
    crime_count: Optional[int] = None


class PatrolRouteOut(BaseModel):
    id:          int
    name:        str
    risk_level:  str
    stops:       List[Dict[str, Any]]
    waypoints:   Optional[List[Dict[str, Any]]]
    distance_km: Optional[float]
    est_minutes: Optional[int]
    num_stops:   int
    created_at:  Optional[datetime]

    class Config:
        from_attributes = True


class PatrolRouteListResponse(BaseModel):
    total: int
    data:  List[PatrolRouteOut]


class PatrolGenerateRequest(BaseModel):
    """Body for POST /api/patrol/generate."""
    location:  Optional[str]   = None
    lat:       Optional[float] = None
    lng:       Optional[float] = None
    radius_km: float           = 10.0
    algorithm: str             = "tsp"   # "tsp" or "dijkstra"
