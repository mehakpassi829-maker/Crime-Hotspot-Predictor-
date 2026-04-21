"""
seed.py — Populates the database with synthetic NYC-area crime data.
Run with:  python -m app.db.seed
"""

import random
import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(os.path.dirname(__file__))))

from datetime import datetime, timedelta
from app.db.database import SessionLocal, create_tables
from app.models.crime import Crime

# ── Seed configuration ─────────────────────────────────────────────────────

CRIME_TYPES = ["Theft", "Assault", "Burglary", "Vandalism", "Drug Offense", "Robbery"]

BOROUGHS = ["Manhattan", "Brooklyn", "Queens", "Bronx", "Staten Island"]

# Hotspot centers with risk weight (higher weight = more crimes generated nearby)
HOTSPOT_CENTERS = [
    {"lat": 40.7589, "lng": -73.9851, "borough": "Manhattan", "area": "Midtown West",    "weight": 0.9},
    {"lat": 40.7484, "lng": -73.9967, "borough": "Manhattan", "area": "Chelsea",          "weight": 0.85},
    {"lat": 40.7791, "lng": -73.9550, "borough": "Manhattan", "area": "Harlem",           "weight": 0.88},
    {"lat": 40.7614, "lng": -73.9776, "borough": "Manhattan", "area": "Theater District", "weight": 0.75},
    {"lat": 40.6892, "lng": -74.0445, "borough": "Brooklyn",  "area": "Bay Ridge",        "weight": 0.7},
    {"lat": 40.6501, "lng": -73.9496, "borough": "Brooklyn",  "area": "Flatbush",         "weight": 0.82},
    {"lat": 40.7488, "lng": -73.9442, "borough": "Queens",    "area": "Long Island City", "weight": 0.65},
    {"lat": 40.7282, "lng": -74.0776, "borough": "Queens",    "area": "Flushing",         "weight": 0.6},
    {"lat": 40.8448, "lng": -73.8648, "borough": "Bronx",     "area": "Fordham",          "weight": 0.78},
    {"lat": 40.8249, "lng": -73.9042, "borough": "Bronx",     "area": "Tremont",          "weight": 0.72},
]

ADDRESSES = [
    "Broadway & 42nd St", "5th Ave & 34th St", "Lexington Ave & 86th St",
    "Amsterdam Ave & 110th St", "Canal St & 6th Ave", "8th Ave & 23rd St",
    "Flatbush Ave & Atlantic Ave", "Jamaica Ave & 165th St", "Grand Concourse & 161st St",
    "Fulton St & Nostrand Ave", "Park Ave & 59th St", "Wall St & Broadway",
]

SEVERITIES = ["low", "medium", "high"]
STATUSES   = ["open", "closed", "under_investigation"]
TIME_PERIODS = ["day", "evening", "night"]


def random_coord(center_lat: float, center_lng: float, spread: float = 0.015):
    """Jitter a coordinate around a hotspot center."""
    return (
        center_lat + (random.random() - 0.5) * spread,
        center_lng + (random.random() - 0.5) * spread,
    )


def random_datetime(days_back: int = 365) -> datetime:
    """Return a random datetime within the last N days."""
    return datetime.utcnow() - timedelta(
        days=random.randint(0, days_back),
        hours=random.randint(0, 23),
        minutes=random.randint(0, 59),
    )


def get_time_period(hour: int) -> str:
    if hour >= 22 or hour < 6:
        return "night"
    if hour >= 18:
        return "evening"
    return "day"


def seed_crimes(n: int = 1000):
    db = SessionLocal()
    try:
        existing = db.query(Crime).count()
        if existing > 0:
            print(f"Database already has {existing} crimes. Skipping seed.")
            return

        crimes = []
        for _ in range(n):
            center   = random.choices(HOTSPOT_CENTERS, weights=[c["weight"] for c in HOTSPOT_CENTERS])[0]
            lat, lng = random_coord(center["lat"], center["lng"])
            ts       = random_datetime()

            crime = Crime(
                crime_type   = random.choice(CRIME_TYPES),
                latitude     = round(lat, 6),
                longitude    = round(lng, 6),
                address      = random.choice(ADDRESSES),
                borough      = center["borough"],
                neighborhood = center["area"],
                severity     = random.choices(SEVERITIES, weights=[0.4, 0.4, 0.2])[0],
                status       = random.choices(STATUSES,   weights=[0.5, 0.3, 0.2])[0],
                occurred_at  = ts,
                time_period  = get_time_period(ts.hour),
                day_of_week  = ts.strftime("%A"),
                is_weekend   = ts.weekday() >= 5,
                description  = f"{random.choice(CRIME_TYPES)} reported near {center['area']}.",
            )
            crimes.append(crime)

        db.bulk_save_objects(crimes)
        db.commit()
        print(f"✅ Seeded {n} crime records successfully.")
    except Exception as e:
        db.rollback()
        print(f"❌ Seed failed: {e}")
        raise
    finally:
        db.close()


if __name__ == "__main__":
    print("Creating tables...")
    create_tables()
    print("Seeding crime data...")
    seed_crimes(1000)
