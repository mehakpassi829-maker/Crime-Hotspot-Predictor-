"""
ml/random_forest.py — Random Forest classifier for crime risk prediction.

Predicts risk level (low / medium / high) at a given lat/lng + time.
The model is trained once and saved to disk; subsequent calls load from disk.
"""

import os
import numpy as np
import pandas as pd
import joblib
from typing import Dict, Any, Tuple, Optional
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder
from sklearn.metrics import classification_report

from app.config import settings
from app.ml.preprocessor import engineer_features, get_feature_columns

RF_MODEL_PATH    = os.path.join(settings.MODELS_DIR, "rf_model.pkl")
RF_ENCODER_PATH  = os.path.join(settings.MODELS_DIR, "rf_encoder.pkl")


# ── Training ───────────────────────────────────────────────────────────────

def train_random_forest(crimes: list) -> Tuple[RandomForestClassifier, Dict]:
    """
    Train a Random Forest on the provided crime records.
    Records are expected to be dicts with DB model fields.

    Returns (trained_model, metrics_dict).
    """
    os.makedirs(settings.MODELS_DIR, exist_ok=True)

    df = pd.DataFrame(crimes)
    df = engineer_features(df)

    feature_cols = get_feature_columns()

    # ── Target: severity level ────────────────────────────────────────
    le = LabelEncoder()
    y  = le.fit_transform(df["severity"].fillna("medium"))

    X = df[feature_cols].fillna(0).values

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )

    model = RandomForestClassifier(
        n_estimators=200,
        max_depth=12,
        min_samples_leaf=5,
        class_weight="balanced",
        random_state=42,
        n_jobs=-1,
    )
    model.fit(X_train, y_train)

    # ── Evaluate ──────────────────────────────────────────────────────
    y_pred   = model.predict(X_test)
    accuracy = float((y_pred == y_test).mean())
    report   = classification_report(y_test, y_pred, target_names=le.classes_, output_dict=True)

    joblib.dump(model, RF_MODEL_PATH)
    joblib.dump(le,    RF_ENCODER_PATH)

    metrics = {
        "accuracy":  round(accuracy * 100, 2),
        "precision": round(report["weighted avg"]["precision"] * 100, 2),
        "recall":    round(report["weighted avg"]["recall"]    * 100, 2),
        "f1_score":  round(report["weighted avg"]["f1-score"]  * 100, 2),
    }
    return model, metrics


# ── Inference ──────────────────────────────────────────────────────────────

def load_rf_model() -> Optional[RandomForestClassifier]:
    """Load saved model from disk. Returns None if not trained yet."""
    if os.path.exists(RF_MODEL_PATH):
        return joblib.load(RF_MODEL_PATH)
    return None


def predict_risk(feature_vector: np.ndarray) -> Dict[str, Any]:
    """
    Predict risk level for a feature vector.
    Falls back to a rule-based heuristic when no trained model exists.

    Returns dict with risk_level, risk_score, confidence, predicted_types.
    """
    model = load_rf_model()

    if model is not None:
        le = joblib.load(RF_ENCODER_PATH) if os.path.exists(RF_ENCODER_PATH) else None
        probs      = model.predict_proba(feature_vector)[0]
        class_idx  = int(np.argmax(probs))
        confidence = float(np.max(probs))

        if le is not None:
            risk_level = le.inverse_transform([class_idx])[0]
        else:
            risk_level = ["low", "medium", "high"][class_idx % 3]

        risk_score = _risk_score_from_probs(probs, le)

        # Top predicted crime types (rule-based on time features)
        predicted_types = _infer_crime_types(feature_vector[0])

    else:
        # ── Fallback heuristic ────────────────────────────────────────
        risk_score, risk_level, confidence = _heuristic_risk(feature_vector[0])
        predicted_types = _infer_crime_types(feature_vector[0])

    return {
        "risk_score":       round(risk_score, 3),
        "risk_level":       risk_level,
        "confidence":       round(confidence * 100, 1),
        "predicted_types":  predicted_types,
    }


def _risk_score_from_probs(probs: np.ndarray, le) -> float:
    """Map class probabilities to a 0–1 scalar risk score."""
    if le is not None:
        classes = list(le.classes_)
        weights = {"low": 0.1, "medium": 0.5, "high": 1.0}
        score = sum(probs[i] * weights.get(classes[i], 0.5) for i in range(len(probs)))
    else:
        score = float(np.dot(probs, [0.1, 0.5, 1.0][: len(probs)]))
    return min(score, 1.0)


def _heuristic_risk(fv: np.ndarray) -> Tuple[float, str, float]:
    """Simple rule-based fallback when no model is trained."""
    hour_sin, hour_cos = fv[2], fv[3]
    # Reconstruct approximate hour
    hour  = (np.arctan2(hour_sin, hour_cos) / (2 * np.pi) * 24) % 24
    night = hour >= 22 or hour < 5

    score = 0.4 + (0.35 if night else 0.0) + float(fv[7]) * 0.1   # is_weekend
    score = min(score, 1.0)
    level = "high" if score > 0.65 else "medium" if score > 0.35 else "low"
    return score, level, 0.72


def _infer_crime_types(fv: np.ndarray) -> list:
    """Return likely crime types based on temporal features."""
    hour_sin, hour_cos = fv[2], fv[3]
    hour = int((np.arctan2(hour_sin, hour_cos) / (2 * np.pi) * 24)) % 24
    if hour >= 22 or hour < 5:
        return ["Robbery", "Assault", "Drug Offense"]
    if hour >= 18:
        return ["Theft", "Drug Offense", "Vandalism"]
    return ["Theft", "Burglary", "Vandalism"]
