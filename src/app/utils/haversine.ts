export interface Punto {
  lat: number;
  lng: number;
}

/** Radio medio de la Tierra en metros. */
const RADIO_TIERRA_M = 6_371_000;

const aRadianes = (grados: number): number => (grados * Math.PI) / 180;

/**
 * Fórmula de Haversine: distancia del círculo máximo entre dos puntos, en metros.
 *   a = sin²(Δφ/2) + cos φ1 · cos φ2 · sin²(Δλ/2)
 *   d = 2R · atan2(√a, √(1−a))
 */
export function distanciaHaversine(p1: Punto, p2: Punto): number {
  const dLat = aRadianes(p2.lat - p1.lat);
  const dLng = aRadianes(p2.lng - p1.lng);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(aRadianes(p1.lat)) * Math.cos(aRadianes(p2.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * RADIO_TIERRA_M * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function estaDentro(punto: Punto, centro: Punto, radioM: number): boolean {
  return distanciaHaversine(punto, centro) <= radioM;
}
