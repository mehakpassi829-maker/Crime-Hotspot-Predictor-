"""
services/gis_service.py — Spatial helper re-exports.
The actual GIS logic lives in prediction_service.py.
This module provides a clean public surface for other consumers.
"""
from app.services.prediction_service import (
    get_heatmap_data,
    filter_crimes_by_area,
    count_nearby_crimes,
)

__all__ = ["get_heatmap_data", "filter_crimes_by_area", "count_nearby_crimes"]
