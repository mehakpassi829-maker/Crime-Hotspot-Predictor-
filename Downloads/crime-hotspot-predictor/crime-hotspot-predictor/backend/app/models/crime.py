"""
models/crime.py — SQLAlchemy ORM model for crime records.
Maps to the 'crimes' table in PostgreSQL.
"""

from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, Text
from sqlalchemy.sql import func
from app.db.database import Base


class Crime(Base):
    __tablename__ = "crimes"

    id           = Column(Integer, primary_key=True, index=True, autoincrement=True)

    # ── Type & location ──────────────────────────────────
    crime_type   = Column(String(50),  nullable=False, index=True)
    latitude     = Column(Float,       nullable=False)
    longitude    = Column(Float,       nullable=False)
    address      = Column(String(255), nullable=True)
    borough      = Column(String(100), nullable=True,  index=True)
    neighborhood = Column(String(100), nullable=True,  index=True)

    # ── Severity & status ────────────────────────────────
    severity     = Column(String(20),  nullable=False, default="medium")  # low / medium / high
    status       = Column(String(30),  nullable=False, default="open")    # open / closed / under_investigation

    # ── Temporal ─────────────────────────────────────────
    occurred_at  = Column(DateTime,    nullable=False, index=True)
    time_period  = Column(String(20),  nullable=True)   # day / evening / night
    day_of_week  = Column(String(15),  nullable=True)
    is_weekend   = Column(Boolean,     nullable=False, default=False)

    # ── Extra ─────────────────────────────────────────────
    description  = Column(Text,        nullable=True)

    # ── Audit ─────────────────────────────────────────────
    created_at   = Column(DateTime(timezone=True), server_default=func.now())
    updated_at   = Column(DateTime(timezone=True), onupdate=func.now())

    def __repr__(self):
        return f"<Crime id={self.id} type={self.crime_type} lat={self.latitude} lng={self.longitude}>"
