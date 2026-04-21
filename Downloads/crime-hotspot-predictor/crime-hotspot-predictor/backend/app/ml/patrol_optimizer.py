"""
ml/patrol_optimizer.py — Patrol route optimization using TSP nearest-neighbour
heuristic (fast, good-enough for ≤20 stops) and Dijkstra-style edge weighting.

Outputs ordered patrol routes that cover the highest-risk hotspots first.
"""

import math
from typing import List, Dict, Any, Tuple


# ── Distance helpers ────────────────────────────────────────────────────────

def haversine_km(lat1: float, lng1: float, lat2: float, lng2: float) -> float:
    """Return great-circle distance in kilometres between two lat/lng points."""
    R = 6371.0
    phi1, phi2 = math.radians(lat1), math.radians(lat2)
    dphi  = math.radians(lat2 - lat1)
    dlambda = math.radians(lng2 - lng1)
    a = math.sin(dphi / 2) ** 2 + math.cos(phi1) * math.cos(phi2) * math.sin(dlambda / 2) ** 2
    return 2 * R * math.asin(math.sqrt(a))


def build_distance_matrix(stops: List[Dict]) -> List[List[float]]:
    """Build an N×N distance matrix (km) for all stops."""
    n   = len(stops)
    mat = [[0.0] * n for _ in range(n)]
    for i in range(n):
        for j in range(n):
            if i != j:
                mat[i][j] = haversine_km(
                    stops[i]["lat"], stops[i]["lng"],
                    stops[j]["lat"], stops[j]["lng"],
                )
    return mat


# ── Nearest-neighbour TSP ───────────────────────────────────────────────────

def tsp_nearest_neighbour(stops: List[Dict], start_idx: int = 0) -> List[Dict]:
    """
    Greedy nearest-neighbour TSP heuristic.
    Starts from the highest-risk stop and greedily visits the nearest unvisited stop.
    Returns stops in visitation order.
    """
    if len(stops) <= 1:
        return stops

    n    = len(stops)
    dist = build_distance_matrix(stops)
    visited   = [False] * n
    route_idx = [start_idx]
    visited[start_idx] = True

    for _ in range(n - 1):
        current = route_idx[-1]
        nearest, best_d = -1, float("inf")
        for j in range(n):
            if not visited[j] and dist[current][j] < best_d:
                best_d, nearest = dist[current][j], j
        route_idx.append(nearest)
        visited[nearest] = True

    return [stops[i] for i in route_idx]


# ── Dijkstra (graph-based) ──────────────────────────────────────────────────

def dijkstra_route(stops: List[Dict]) -> List[Dict]:
    """
    Build a minimum-spanning-tree style route using Dijkstra's algorithm on the
    complete graph.  In practice for ≤20 nodes this is equivalent to Prim's MST.
    Returns stops ordered by MST traversal (pre-order DFS from the first node).
    """
    if len(stops) <= 1:
        return stops

    n    = len(stops)
    dist = build_distance_matrix(stops)

    # Prim's MST
    in_mst  = [False] * n
    parent  = [-1] * n
    key     = [float("inf")] * n
    key[0]  = 0.0

    for _ in range(n):
        # Pick vertex not yet in MST with minimum key
        u = min((i for i in range(n) if not in_mst[i]), key=lambda i: key[i])
        in_mst[u] = True
        for v in range(n):
            if not in_mst[v] and dist[u][v] < key[v]:
                key[v], parent[v] = dist[u][v], u

    # Build adjacency list from MST
    adj: Dict[int, List[int]] = {i: [] for i in range(n)}
    for v in range(1, n):
        u = parent[v]
        adj[u].append(v)
        adj[v].append(u)

    # DFS pre-order traversal starting from node 0
    order: List[int] = []
    stack = [0]
    seen: set = set()
    while stack:
        node = stack.pop()
        if node in seen:
            continue
        seen.add(node)
        order.append(node)
        for nb in adj[node]:
            if nb not in seen:
                stack.append(nb)

    return [stops[i] for i in order]


# ── Route metrics ───────────────────────────────────────────────────────────

def compute_route_metrics(ordered_stops: List[Dict]) -> Tuple[float, int]:
    """
    Compute total distance (km) and estimated patrol time (minutes).
    Assumes average patrol speed of 20 km/h in urban area.
    Returns (distance_km, est_minutes).
    """
    if len(ordered_stops) < 2:
        return 0.0, 0

    total_km = sum(
        haversine_km(
            ordered_stops[i]["lat"],   ordered_stops[i]["lng"],
            ordered_stops[i+1]["lat"], ordered_stops[i+1]["lng"],
        )
        for i in range(len(ordered_stops) - 1)
    )
    speed_kmh   = 20.0
    est_minutes = int((total_km / speed_kmh) * 60)
    return round(total_km, 2), est_minutes


# ── Main entry point ────────────────────────────────────────────────────────

def generate_patrol_routes(
    hotspots: List[Dict],
    algorithm: str = "tsp",
) -> List[Dict[str, Any]]:
    """
    Generate optimized patrol routes from a list of hotspot dicts.

    Strategy:
      - High-risk hotspots → Route Alpha (priority)
      - Medium-risk        → Route Beta
      - Low-risk           → Route Gamma
      - Mixed / overflow   → Route Delta

    Args:
        hotspots:  list of hotspot dicts (from detect_hotspots)
        algorithm: "tsp" or "dijkstra"

    Returns list of patrol route dicts.
    """
    route_fn = tsp_nearest_neighbour if algorithm == "tsp" else dijkstra_route

    # Bucket by risk
    high   = [h for h in hotspots if h["risk_level"] == "high"]
    medium = [h for h in hotspots if h["risk_level"] == "medium"]
    low    = [h for h in hotspots if h["risk_level"] == "low"]

    def _make_stops(bucket: List[Dict]) -> List[Dict]:
        return [
            {
                "lat":         h["center_lat"],
                "lng":         h["center_lng"],
                "name":        h.get("area_name", f"Zone {h['cluster_id']}"),
                "risk_level":  h["risk_level"],
                "crime_count": h["crime_count"],
            }
            for h in bucket
        ]

    route_specs = [
        {"name": "Route Alpha", "risk_level": "high",   "stops_raw": _make_stops(high[:4])},
        {"name": "Route Beta",  "risk_level": "high",   "stops_raw": _make_stops(high[4:] + medium[:2])},
        {"name": "Route Gamma", "risk_level": "medium", "stops_raw": _make_stops(medium[2:5])},
        {"name": "Route Delta", "risk_level": "low",    "stops_raw": _make_stops(medium[5:] + low[:3])},
    ]

    routes = []
    for idx, spec in enumerate(route_specs, 1):
        raw = spec["stops_raw"]
        if len(raw) < 2:
            continue

        ordered            = route_fn(raw)
        distance_km, mins  = compute_route_metrics(ordered)

        routes.append({
            "id":          idx,
            "name":        spec["name"],
            "risk_level":  spec["risk_level"],
            "stops":       ordered,
            "waypoints":   ordered,   # in a real system: road-snapped via OSRM
            "distance_km": distance_km,
            "est_minutes": mins,
            "num_stops":   len(ordered),
        })

    return routes
