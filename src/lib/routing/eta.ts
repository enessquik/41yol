import type { Coordinates, RoutePlan, Stop } from "@/lib/types/transit";

function toRadians(value: number) {
  return (value * Math.PI) / 180;
}

export function haversineDistanceKm(a: Coordinates, b: Coordinates): number {
  const earthRadiusKm = 6371;
  const dLat = toRadians(b.lat - a.lat);
  const dLng = toRadians(b.lng - a.lng);

  const lat1 = toRadians(a.lat);
  const lat2 = toRadians(b.lat);

  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);

  const h = sinLat * sinLat + Math.cos(lat1) * Math.cos(lat2) * sinLng * sinLng;
  return 2 * earthRadiusKm * Math.asin(Math.sqrt(h));
}

function getTrafficSpeedKmh(date: Date): number {
  const hour = date.getHours();

  if ((hour >= 7 && hour < 10) || (hour >= 17 && hour < 20)) {
    return 16;
  }

  if (hour >= 22 || hour < 6) {
    return 30;
  }

  return 24;
}

function getExpectedWaitMinutes(date: Date): number {
  const hour = date.getHours();

  if ((hour >= 7 && hour < 10) || (hour >= 17 && hour < 20)) {
    return 7;
  }

  if (hour >= 22 || hour < 6) {
    return 12;
  }

  return 9;
}

export function estimatePlanByStops(from: Stop, to: Stop, now = new Date()): RoutePlan {
  const crowFlyDistanceKm = haversineDistanceKm(from.coordinates, to.coordinates);

  // Otobüs hattı yolunun düz çizgiden uzun olmasını telafi eden katsayı.
  const routeDistanceKm = crowFlyDistanceKm * 1.35;
  const speedKmh = getTrafficSpeedKmh(now);
  const waitMinutes = getExpectedWaitMinutes(now);
  const inVehicleMinutes = (routeDistanceKm / speedKmh) * 60;

  const estimatedMinutes = Math.max(1, Math.round(waitMinutes + inVehicleMinutes));

  return {
    from: from.name,
    to: to.name,
    lineCodes: [],
    estimatedMinutes,
    distanceKm: Number(routeDistanceKm.toFixed(2)),
  };
}
