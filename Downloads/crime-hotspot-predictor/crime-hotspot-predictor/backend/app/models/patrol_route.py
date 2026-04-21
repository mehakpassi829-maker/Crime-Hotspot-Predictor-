"""
models/patrol_route.py — SQLAlchemy model for optimized patrol routes.
Each row represents one patrol route covering multiple hotspot stops.
"""

from sqlalchemy import Column, Integer, String, Float, DateTime, JSON
from sqlalchemy.sql import func
from app.db.database import Base


class PatrolRoute(Base):
    __tablename__ = "patrol_routes"

    id           = Column(Integer, primary_key=True, index=True, autoincrement=True)
    name         = Column(String(100), nullable=False)           # e.g. "Route Alpha"
    risk_level   = Column(String(20),  nullable=False, default="medium")
    stops        = Column(JSON,        nullable=False, default=list)  # list of {lat, lng, name}
    waypoints    = Column(JSON,        nullable=True,  default=list)  # interpolated path coords
    distance_km  = Column(Float,       nullable=True)
    est_minutes  = Column(Integer,     nullable=True)
    num_stops    = Column(Integer,     nullable=False, default=0)
    created_at   = Column(DateTime(timezone=True), server_default=func.now())

    def __repr__(self):
        return f"<PatrolRoute name={self.name} stops={self.num_stops}>"
