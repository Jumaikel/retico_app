/**
 * Geo Utilities
 * Haversine formula and distance calculations for proposals
 */

// Earth's radius in kilometers
const EARTH_RADIUS_KM = 6371;

export interface Coordinates {
  latitude: number;
  longitude: number;
}

/**
 * Calculate distance between two points using Haversine formula
 * @returns Distance in kilometers
 */
export function calculateDistance(
  point1: Coordinates,
  point2: Coordinates,
): number {
  const lat1Rad = toRadians(point1.latitude);
  const lat2Rad = toRadians(point2.latitude);
  const deltaLat = toRadians(point2.latitude - point1.latitude);
  const deltaLon = toRadians(point2.longitude - point1.longitude);

  const a =
    Math.sin(deltaLat / 2) * Math.sin(deltaLat / 2) +
    Math.cos(lat1Rad) *
      Math.cos(lat2Rad) *
      Math.sin(deltaLon / 2) *
      Math.sin(deltaLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return EARTH_RADIUS_KM * c;
}

/**
 * Convert degrees to radians
 */
function toRadians(degrees: number): number {
  return degrees * (Math.PI / 180);
}

/**
 * Check if a point is within a radius of another point
 */
export function isWithinRadius(
  center: Coordinates,
  point: Coordinates,
  radiusKm: number,
): boolean {
  return calculateDistance(center, point) <= radiusKm;
}

/**
 * Filter items by distance from a center point
 */
export function filterByDistance<
  T extends { latitude: number; longitude: number },
>(items: T[], center: Coordinates, radiusKm: number): T[] {
  return items.filter((item) =>
    isWithinRadius(
      center,
      { latitude: item.latitude, longitude: item.longitude },
      radiusKm,
    ),
  );
}

/**
 * Sort items by distance from a center point (nearest first)
 */
export function sortByDistance<
  T extends { latitude: number; longitude: number },
>(items: T[], center: Coordinates): T[] {
  return [...items].sort((a, b) => {
    const distA = calculateDistance(center, {
      latitude: a.latitude,
      longitude: a.longitude,
    });
    const distB = calculateDistance(center, {
      latitude: b.latitude,
      longitude: b.longitude,
    });
    return distA - distB;
  });
}

/**
 * Add distance property to items
 */
export function addDistanceToItems<
  T extends { latitude: number; longitude: number },
>(items: T[], center: Coordinates): (T & { distance: number })[] {
  return items.map((item) => ({
    ...item,
    distance: calculateDistance(center, {
      latitude: item.latitude,
      longitude: item.longitude,
    }),
  }));
}

/**
 * Distance filter options
 */
export const DISTANCE_FILTER_OPTIONS = [
  { label: "5 km", value: 5 },
  { label: "10 km", value: 10 },
  { label: "25 km", value: 25 },
  { label: "50 km", value: 50 },
] as const;

export type DistanceFilterValue =
  | (typeof DISTANCE_FILTER_OPTIONS)[number]["value"]
  | null;
