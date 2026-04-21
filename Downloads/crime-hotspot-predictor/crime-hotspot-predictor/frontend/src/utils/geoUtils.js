// utils/geoUtils.js — Geographic helper functions

/**
 * Calculate haversine distance between two lat/lng points.
 * Returns distance in kilometres.
 */
export function haversineKm(lat1, lng1, lat2, lng2) {
  const R    = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a    = Math.sin(dLat / 2) ** 2 +
               Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

function toRad(deg) { return (deg * Math.PI) / 180; }

/** Convert metres to approximate degree delta at given latitude. */
export function metersToDeg(meters, lat = 40.7) {
  return { lat: meters / 111_000, lng: meters / (111_000 * Math.cos(toRad(lat))) };
}

/** Format lat/lng for display */
export function formatCoord(lat, lng) {
  return `${Math.abs(lat).toFixed(4)}°${lat >= 0 ? 'N' : 'S'}, ${Math.abs(lng).toFixed(4)}°${lng >= 0 ? 'E' : 'W'}`;
}
