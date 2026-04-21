"""
services/crime_service.py — Business logic layer for crime data.
Routes call these functions; they never touch the DB directly.
"""

from typing import List, Optional
from sqlalchemy.orm import Session
from sqlalchemy import and_
from datetime import datetime

from app.models.crime import Crime
from app.schemas.crime import CrimeCreate, CrimeUpdate


def get_crimes(
    db:          Session,
    crime_type:  Optional[str]  = None,
    borough:     Optional[str]  = None,
    severity:    Optional[str]  = None,
    time_period: Optional[str]  = None,
    is_weekend:  Optional[bool] = None,
    page:        int = 1,
    limit:       int = 100,
) -> dict:
    """Return paginated, filtered crime records."""
    query = db.query(Crime)

    if crime_type:
        query = query.filter(Crime.crime_type == crime_type)
    if borough:
        query = query.filter(Crime.borough == borough)
    if severity:
        query = query.filter(Crime.severity == severity)
    if time_period:
        query = query.filter(Crime.time_period == time_period)
    if is_weekend is not None:
        query = query.filter(Crime.is_weekend == is_weekend)

    total = query.count()
    data  = query.order_by(Crime.occurred_at.desc()).offset((page - 1) * limit).limit(limit).all()

    return {"total": total, "page": page, "limit": limit, "data": data}


def get_crime_by_id(db: Session, crime_id: int) -> Optional[Crime]:
    return db.query(Crime).filter(Crime.id == crime_id).first()


def create_crime(db: Session, payload: CrimeCreate) -> Crime:
    """Insert a new crime record and compute derived temporal fields."""
    crime = Crime(
        crime_type   = payload.crime_type,
        latitude     = payload.latitude,
        longitude    = payload.longitude,
        address      = payload.address,
        borough      = payload.borough,
        neighborhood = payload.neighborhood,
        severity     = payload.severity,
        status       = payload.status,
        occurred_at  = payload.occurred_at,
        time_period  = _get_time_period(payload.occurred_at.hour),
        day_of_week  = payload.occurred_at.strftime("%A"),
        is_weekend   = payload.occurred_at.weekday() >= 5,
        description  = payload.description,
    )
    db.add(crime)
    db.commit()
    db.refresh(crime)
    return crime


def update_crime(db: Session, crime_id: int, payload: CrimeUpdate) -> Optional[Crime]:
    crime = get_crime_by_id(db, crime_id)
    if not crime:
        return None
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(crime, field, value)
    db.commit()
    db.refresh(crime)
    return crime


def delete_crime(db: Session, crime_id: int) -> bool:
    crime = get_crime_by_id(db, crime_id)
    if not crime:
        return False
    db.delete(crime)
    db.commit()
    return True


def get_all_as_dicts(db: Session) -> List[dict]:
    """Return all crimes as plain dicts (for ML pipeline ingestion)."""
    crimes = db.query(Crime).all()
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


def get_stats(db: Session) -> dict:
    """Compute summary statistics for the dashboard."""
    from sqlalchemy import func

    total = db.query(Crime).count()

    type_counts = (
        db.query(Crime.crime_type, func.count(Crime.id).label("count"))
        .group_by(Crime.crime_type)
        .all()
    )

    severity_counts = (
        db.query(Crime.severity, func.count(Crime.id).label("count"))
        .group_by(Crime.severity)
        .all()
    )

    hour_counts = (
        db.query(func.extract("hour", Crime.occurred_at).label("hour"),
                 func.count(Crime.id).label("count"))
        .group_by("hour")
        .order_by("hour")
        .all()
    )

    peak_hour = max(hour_counts, key=lambda x: x.count).hour if hour_counts else 0

    top_borough = (
        db.query(Crime.borough, func.count(Crime.id).label("count"))
        .group_by(Crime.borough)
        .order_by(func.count(Crime.id).desc())
        .first()
    )

    return {
        "total_crimes":    total,
        "peak_hour":       int(peak_hour),
        "top_borough":     top_borough.borough if top_borough else "N/A",
        "by_type":         {r.crime_type: r.count for r in type_counts},
        "by_severity":     {r.severity:   r.count for r in severity_counts},
        "by_hour":         {int(r.hour):  r.count for r in hour_counts},
    }


def _get_time_period(hour: int) -> str:
    if hour >= 22 or hour < 6:
        return "night"
    if hour >= 18:
        return "evening"
    return "day"
