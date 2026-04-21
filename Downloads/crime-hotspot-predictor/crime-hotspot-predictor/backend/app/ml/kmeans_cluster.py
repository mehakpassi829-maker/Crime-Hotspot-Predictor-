"""
ml/kmeans_cluster.py — K-Means clustering for hotspot detection.

Workflow:
  1. Load crime coordinates from DB.
  2. Fit (or load) a KMeans model.
  3. Assign each crime to a cluster.
  4. Return cluster centroids with risk levels.
"""

import os
import numpy as np
import pandas as pd
import joblib
from typing import List, Dict, Any, Optional
from sklearn.cluster import KMeans
from sklearn.preprocessing import StandardScaler
from app.config import settings


KMEANS_MODEL_PATH = os.path.join(settings.MODELS_DIR, "kmeans_model.pkl")
SCALER_PATH       = os.path.join(settings.MODELS_DIR, "kmeans_scaler.pkl")


# ── Risk level helper ──────────────────────────────────────────────────────

def assign_risk_level(crime_count: int, all_counts: List[int]) -> str:
    """
    Assign risk level based on quantile position within all cluster counts.
    """
    if not all_counts:
        return "medium"
    p33 = np.percentile(all_counts, 33)
    p66 = np.percentile(all_counts, 66)
    if crime_count >= p66:
        return "high"
    if crime_count >= p33:
        return "medium"
    return "low"


# ── Training ───────────────────────────────────────────────────────────────

def train_kmeans(
    coords: np.ndarray,
    k: int = 8,
    random_state: int = 42
) -> KMeans:
    """
    Fit a KMeans model on lat/lng coordinates.
    Saves model and scaler to disk for later inference.

    Args:
        coords:       numpy array of shape (N, 2) — [[lat, lng], ...]
        k:            number of clusters
        random_state: for reproducibility

    Returns trained KMeans model.
    """
    os.makedirs(settings.MODELS_DIR, exist_ok=True)

    scaler = StandardScaler()
    coords_scaled = scaler.fit_transform(coords)

    model = KMeans(n_clusters=k, random_state=random_state, n_init=10, max_iter=300)
    model.fit(coords_scaled)

    joblib.dump(model,  KMEANS_MODEL_PATH)
    joblib.dump(scaler, SCALER_PATH)
    return model


def load_kmeans() -> Optional[KMeans]:
    """Load saved KMeans model from disk. Returns None if not found."""
    if os.path.exists(KMEANS_MODEL_PATH):
        return joblib.load(KMEANS_MODEL_PATH)
    return None


# ── Inference ──────────────────────────────────────────────────────────────

def detect_hotspots(
    crimes: List[Dict],
    k: int = 8,
    retrain: bool = False,
) -> List[Dict[str, Any]]:
    """
    Main entry point: given a list of crime dicts, return detected hotspots.

    Args:
        crimes:  list of dicts with 'latitude', 'longitude', 'crime_type', etc.
        k:       number of K-Means clusters
        retrain: force re-training even if a saved model exists

    Returns list of hotspot dicts ready to be serialised.
    """
    if not crimes:
        return []

    df = pd.DataFrame(crimes)
    coords = df[["latitude", "longitude"]].values

    # ── Load or train ────────────────────────────────────────────────
    if retrain or not os.path.exists(KMEANS_MODEL_PATH):
        model  = train_kmeans(coords, k=k)
        scaler = joblib.load(SCALER_PATH)
    else:
        model  = joblib.load(KMEANS_MODEL_PATH)
        scaler = joblib.load(SCALER_PATH) if os.path.exists(SCALER_PATH) else StandardScaler().fit(coords)

    coords_scaled = scaler.transform(coords)
    labels        = model.predict(coords_scaled)
    df["cluster"] = labels

    # ── Build cluster summaries ──────────────────────────────────────
    centroids      = scaler.inverse_transform(model.cluster_centers_)
    crime_counts   = df["cluster"].value_counts().to_dict()
    all_counts     = list(crime_counts.values())

    hotspots = []
    for cluster_id in range(k):
        cluster_df    = df[df["cluster"] == cluster_id]
        count         = len(cluster_df)
        if count == 0:
            continue

        dominant_crime = (
            cluster_df["crime_type"].value_counts().index[0]
            if "crime_type" in cluster_df.columns and not cluster_df.empty
            else None
        )
        borough = (
            cluster_df["borough"].mode()[0]
            if "borough" in cluster_df.columns and not cluster_df["borough"].isna().all()
            else None
        )
        area_name = (
            cluster_df["neighborhood"].mode()[0]
            if "neighborhood" in cluster_df.columns and not cluster_df["neighborhood"].isna().all()
            else f"Zone {cluster_id + 1}"
        )

        hotspots.append({
            "cluster_id":     int(cluster_id),
            "center_lat":     float(centroids[cluster_id][0]),
            "center_lng":     float(centroids[cluster_id][1]),
            "radius_m":       _estimate_radius(cluster_df, centroids[cluster_id]),
            "risk_level":     assign_risk_level(count, all_counts),
            "crime_count":    int(count),
            "area_name":      area_name,
            "borough":        borough,
            "dominant_crime": dominant_crime,
        })

    # Sort by crime count descending
    hotspots.sort(key=lambda h: h["crime_count"], reverse=True)
    return hotspots


def _estimate_radius(cluster_df: pd.DataFrame, centroid: np.ndarray) -> float:
    """Estimate cluster radius as mean distance from centroid (metres)."""
    if cluster_df.empty:
        return 500.0
    lats = cluster_df["latitude"].values
    lngs = cluster_df["longitude"].values
    # Approximate metres per degree
    dists = np.sqrt(((lats - centroid[0]) * 111_000) ** 2 +
                    ((lngs - centroid[1]) * 85_000)  ** 2)
    return float(np.mean(dists))
