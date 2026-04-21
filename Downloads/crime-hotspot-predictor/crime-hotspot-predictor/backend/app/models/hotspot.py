"""
models/hotspot.py — SQLAlchemy model for detected hotspot zones.
Each row represents a K-Means cluster centroid.
"""

from sqlalchemy import Column, Integer, String, Float, DateTime, JSON
from sqlalchemy.sql import func
from app.db.database import Base


class Hotspot(Base):
    __tablename__ = "hotspots"

    id           = Column(Integer, primary_key=True, index=True, autoincrement=True)
    cluster_id   = Column(Integer,  nullable=False)          # K-Means cluster index
    center_lat   = Column(Float,    nullable=False)
    center_lng   = Column(Float,    nullable=False)
    radius_m     = Column(Float,    nullable=True,  default=500.0)   # estimated radius in metres
    risk_level   = Column(String(20), nullable=False, default="medium")  # low / medium / high
    crime_count  = Column(Integer,  nullable=False, default=0)
    area_name    = Column(String(150), nullable=True)
    borough      = Column(String(100), nullable=True)
    dominant_crime = Column(String(50), nullable=True)
    created_at   = Column(DateTime(timezone=True), server_default=func.now())

    def __repr__(self):
        return f"<Hotspot cluster={self.cluster_id} risk={self.risk_level}>"
