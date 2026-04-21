# patrol_route.py — re-exports from hotspot schema for clean imports
from app.schemas.hotspot import PatrolRouteOut, PatrolRouteListResponse, PatrolGenerateRequest, PatrolStop
__all__ = ["PatrolRouteOut", "PatrolRouteListResponse", "PatrolGenerateRequest", "PatrolStop"]
