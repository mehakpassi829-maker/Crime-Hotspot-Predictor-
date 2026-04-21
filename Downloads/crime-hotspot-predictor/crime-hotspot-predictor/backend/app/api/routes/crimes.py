"""
api/routes/crimes.py — CRUD endpoints for crime records + statistics.
"""

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import Optional

from app.db.database    import get_db
from app.schemas.crime  import CrimeCreate, CrimeUpdate, CrimeOut, CrimeListResponse
from app.services       import crime_service

router = APIRouter(prefix="/api/crimes", tags=["Crimes"])


@router.get("", response_model=CrimeListResponse)
def list_crimes(
    crime_type:  Optional[str]  = Query(None),
    borough:     Optional[str]  = Query(None),
    severity:    Optional[str]  = Query(None),
    time_period: Optional[str]  = Query(None),
    is_weekend:  Optional[bool] = Query(None),
    page:        int            = Query(1,   ge=1),
    limit:       int            = Query(100, le=500),
    db: Session = Depends(get_db),
):
    """Return paginated, filterable list of crime records."""
    return crime_service.get_crimes(
        db, crime_type=crime_type, borough=borough, severity=severity,
        time_period=time_period, is_weekend=is_weekend, page=page, limit=limit,
    )


@router.get("/stats")
def crime_stats(db: Session = Depends(get_db)):
    """Dashboard statistics: totals, peak hour, breakdowns."""
    return crime_service.get_stats(db)


@router.get("/heatmap")
def heatmap_data(
    crime_type:  Optional[str]  = Query(None),
    time_period: Optional[str]  = Query(None),
    borough:     Optional[str]  = Query(None),
    is_weekend:  Optional[bool] = Query(None),
    db: Session = Depends(get_db),
):
    """Return lightweight [lat, lng, weight] list for Leaflet heatmap."""
    from app.services.prediction_service import get_heatmap_data
    filters = {
        "crime_type":  crime_type,
        "time_period": time_period,
        "borough":     borough,
        "is_weekend":  is_weekend,
    }
    data = get_heatmap_data(db, filters)
    return {"total": len(data), "data": data}


@router.get("/{crime_id}", response_model=CrimeOut)
def get_crime(crime_id: int, db: Session = Depends(get_db)):
    crime = crime_service.get_crime_by_id(db, crime_id)
    if not crime:
        raise HTTPException(status_code=404, detail="Crime not found")
    return crime


@router.post("", response_model=CrimeOut, status_code=201)
def create_crime(payload: CrimeCreate, db: Session = Depends(get_db)):
    return crime_service.create_crime(db, payload)


@router.put("/{crime_id}", response_model=CrimeOut)
def update_crime(crime_id: int, payload: CrimeUpdate, db: Session = Depends(get_db)):
    crime = crime_service.update_crime(db, crime_id, payload)
    if not crime:
        raise HTTPException(status_code=404, detail="Crime not found")
    return crime


@router.delete("/{crime_id}", status_code=204)
def delete_crime(crime_id: int, db: Session = Depends(get_db)):
    deleted = crime_service.delete_crime(db, crime_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Crime not found")
