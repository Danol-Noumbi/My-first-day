/** Projection orthographique : la même formule que le shader, pour placer traits et noms. */
export interface View {
  /** Centre regardé, en radians. */
  lat: number;
  lon: number;
  zoom: number;
}

export const toRadians = (degrees: number) => (degrees * Math.PI) / 180;

/**
 * Position d'un point en unités de lentille (-1 à 1, y vers le haut),
 * ou null s'il est hors champ.
 */
export function project(latitude: number, longitude: number, view: View) {
  const lat = toRadians(latitude);
  const delta = toRadians(longitude) - view.lon;
  const depth =
    Math.sin(view.lat) * Math.sin(lat) + Math.cos(view.lat) * Math.cos(lat) * Math.cos(delta);
  if (depth <= 0) return null;

  const x = Math.cos(lat) * Math.sin(delta) * view.zoom;
  const y =
    (Math.cos(view.lat) * Math.sin(lat) - Math.sin(view.lat) * Math.cos(lat) * Math.cos(delta)) *
    view.zoom;
  return x * x + y * y <= 1 ? { x, y } : null;
}