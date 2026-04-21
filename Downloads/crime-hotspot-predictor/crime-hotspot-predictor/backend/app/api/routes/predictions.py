"""
api/routes/predictions.py — ML prediction endpoints.
"""

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.database           import get_db
from app.schemas.prediction    import PredictRequest, PredictResponse, BatchPredictRequest, BatchPredictResponse
from app.services.prediction_service import predict_single
from app.ml.random_forest      import train_random_forest
from app.services.crime_service import get_all_as_dicts

router = APIRouter(prefix="/api/predict", tags=["Predictions"])


@router.post("", response_model=PredictResponse)
def predict(payload: PredictRequest, db: Session = Depends(get_db)):
    """
    Predict crime risk level at a given location and time.
    Uses the trained Random Forest model.
    """
    return predict_single(payload, db)


@router.post("/batch", response_model=BatchPredictResponse)
def batch_predict(payload: BatchPredictRequest, db: Session = Depends(get_db)):
    """Predict risk for multiple locations in one call."""
    results = [predict_single(req, db) for req in payload.locations]
    return {"total": len(results), "results": results}


@router.post("/train")
def retrain_model(db: Session = Depends(get_db)):
    """Retrain the Random Forest model on the current DB data."""
    crimes = get_all_as_dicts(db)
    if len(crimes) < 50:
        return {"message": "Not enough data to train (need ≥ 50 records)", "trained": False}
    _, metrics = train_random_forest(crimes)
    return {"message": "Model retrained successfully", "trained": True, "metrics": metrics}
