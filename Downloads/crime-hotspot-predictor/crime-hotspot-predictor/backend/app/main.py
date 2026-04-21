"""
main.py — FastAPI application entry point.
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from app.config import settings
from app.db.database import create_tables
from app.api.routes import crimes, predictions, hotspots, patrol


@asynccontextmanager
async def lifespan(app: FastAPI):
    print("Starting Crime Hotspot Predictor API...")
    create_tables()
    print("Database tables ready.")

    try:
        from app.db.seed import seed_crimes
        seed_crimes(1000)
    except Exception as e:
        print(f"Seed skipped: {e}")

    try:
        import os
        rf_path = os.path.join(settings.MODELS_DIR, "rf_model.pkl")
        if not os.path.exists(rf_path):
            from app.services.crime_service import get_all_as_dicts
            from app.ml.random_forest import train_random_forest
            from app.db.database import SessionLocal
            db = SessionLocal()
            crimes_data = get_all_as_dicts(db)
            db.close()
            if len(crimes_data) >= 50:
                _, metrics = train_random_forest(crimes_data)
                print(f"RF model trained — accuracy: {metrics['accuracy']}%")
    except Exception as e:
        print(f"Model training skipped: {e}")

    yield
    print("Shutting down...")


app = FastAPI(
    title="Crime Hotspot Predictor API",
    description="ML + GIS backend for predicting crime hotspots and patrol routes.",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", settings.FRONTEND_URL],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(crimes.router)
app.include_router(predictions.router)
app.include_router(hotspots.router)
app.include_router(patrol.router)


@app.get("/", tags=["Health"])
def root():
    return {"status": "ok", "message": "Crime Hotspot Predictor API is running.", "docs": "/docs"}


@app.get("/health", tags=["Health"])
def health():
    return {"status": "healthy"}
