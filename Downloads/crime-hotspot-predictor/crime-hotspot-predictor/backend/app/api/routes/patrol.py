"""
api/routes/patrol.py — Patrol route generation endpoints.
"""

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.database              import get_db
from app.schemas.hotspot          import PatrolGenerateRequest
from app.ml.patrol_optimizer      import generate_patrol_routes
from app.ml.preprocessor          import geocode_location
from app.services.prediction_service import filter_crimes_by_area
from app.services.crime_service   import get_all_as_dicts
from app.ml.kmeans_cluster        import detect_hotspots

router = APIRouter(prefix="/api/patrol", tags=["Patrol"])


@router.get("")
def list_patrol_routes(db: Session = Depends(get_db)):
    """Return stored patrol routes; auto-generates if table empty."""
    from app.models.patrol_route import PatrolRoute
    routes = db.query(PatrolRoute).all()
    if not routes:
        crimes   = get_all_as_dicts(db)
        hotspots = detect_hotspots(crimes, k=8)
        generated = generate_patrol_routes(hotspots)
        _save_routes(db, generated)
        routes = db.query(PatrolRoute).all()

    return {
        "total": len(routes),
        "data": [
            {
                "id":          r.id,
                "name":        r.name,
                "risk_level":  r.risk_level,
                "stops":       r.stops,
                "waypoints":   r.waypoints,
                "distance_km": r.distance_km,
                "est_minutes": r.est_minutes,
                "num_stops":   r.num_stops,
            }
            for r in routes
        ],
    }


@router.post("/generate")
async def generate(payload: PatrolGenerateRequest, db: Session = Depends(get_db)):
    """Generate optimized patrol routes for a location."""
    if payload.location:
        coords = await geocode_location(payload.location)
        if coords:
            payload.lat, payload.lng = coords

    if payload.lat and payload.lng:
        crimes = filter_crimes_by_area(db, payload.lat, payload.lng, payload.radius_km)
    else:
        crimes = get_all_as_dicts(db)

    hotspots = detect_hotspots(crimes, k=8)
    routes   = generate_patrol_routes(hotspots, algorithm=payload.algorithm)

    from app.models.patrol_route import PatrolRoute
    db.query(PatrolRoute).delete()
    _save_routes(db, routes)

    return {"message": f"Generated {len(routes)} patrol routes", "routes": routes}


def _save_routes(db: Session, routes: list):
    from app.models.patrol_route import PatrolRoute
    for r in routes:
        db.add(PatrolRoute(
            name        = r["name"],
            risk_level  = r["risk_level"],
            stops       = r["stops"],
            waypoints   = r.get("waypoints", []),
            distance_km = r.get("distance_km"),
            est_minutes = r.get("est_minutes"),
            num_stops   = r["num_stops"],
        ))
    db.commit()
