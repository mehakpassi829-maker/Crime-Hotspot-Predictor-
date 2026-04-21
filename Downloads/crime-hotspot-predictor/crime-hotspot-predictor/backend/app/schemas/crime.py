"""
schemas/crime.py — Pydantic v2 schemas for request validation and response serialization.
"""

from pydantic import BaseModel, Field, field_validator
from typing import Optional, List
from datetime import datetime
from enum import Enum


class SeverityEnum(str, Enum):
    low    = "low"
    medium = "medium"
    high   = "high"


class StatusEnum(str, Enum):
    open                 = "open"
    closed               = "closed"
    under_investigation  = "under_investigation"


# ── Request schemas ───────────────────────────────────────────────────────

class CrimeCreate(BaseModel):
    crime_type:   str           = Field(..., min_length=2, max_length=50)
    latitude:     float         = Field(..., ge=-90,  le=90)
    longitude:    float         = Field(..., ge=-180, le=180)
    address:      Optional[str] = None
    borough:      Optional[str] = None
    neighborhood: Optional[str] = None
    severity:     SeverityEnum  = SeverityEnum.medium
    status:       StatusEnum    = StatusEnum.open
    occurred_at:  datetime
    description:  Optional[str] = None

    @field_validator("crime_type")
    @classmethod
    def validate_crime_type(cls, v):
        allowed = {"Theft", "Assault", "Burglary", "Vandalism", "Drug Offense", "Robbery"}
        if v not in allowed:
            raise ValueError(f"crime_type must be one of {allowed}")
        return v


class CrimeUpdate(BaseModel):
    crime_type:   Optional[str]          = None
    severity:     Optional[SeverityEnum] = None
    status:       Optional[StatusEnum]   = None
    description:  Optional[str]          = None


# ── Response schemas ──────────────────────────────────────────────────────

class CrimeOut(BaseModel):
    id:           int
    crime_type:   str
    latitude:     float
    longitude:    float
    address:      Optional[str]
    borough:      Optional[str]
    neighborhood: Optional[str]
    severity:     str
    status:       str
    occurred_at:  datetime
    time_period:  Optional[str]
    day_of_week:  Optional[str]
    is_weekend:   bool
    description:  Optional[str]
    created_at:   Optional[datetime]

    class Config:
        from_attributes = True


class CrimeListResponse(BaseModel):
    total:  int
    page:   int
    limit:  int
    data:   List[CrimeOut]


# ── Filter query params schema ─────────────────────────────────────────────

class CrimeFilter(BaseModel):
    crime_type:   Optional[str] = None
    borough:      Optional[str] = None
    severity:     Optional[str] = None
    time_period:  Optional[str] = None   # day / evening / night
    is_weekend:   Optional[bool] = None
    page:         int = Field(default=1,   ge=1)
    limit:        int = Field(default=100, le=500)
