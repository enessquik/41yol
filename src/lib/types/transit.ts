export type Coordinates = {
  lat: number;
  lng: number;
};

export type Stop = {
  id: string;
  name: string;
  coordinates: Coordinates;
  lines?: string[];
};

export type Line = {
  id: string;
  code: string;
  name: string;
  color?: string;
  routeType?: string;
  tripCount?: number;
};

export type Trip = {
  id: string;
  lineId: string;
  stopIds: string[];
};

export type RoutePlan = {
  from: string;
  to: string;
  lineCodes: string[];
  estimatedMinutes: number;
  distanceKm?: number;
};
