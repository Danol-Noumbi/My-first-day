import type { BirthWeather } from "@/types/weather";
import type { NormalizedDay } from "./normalize";

/**
 * Heure la plus proche de la naissance, dans la journée de naissance
 * (14h27 donne 14h00, 14h45 donne 15h00).
 */
export function selectBirthWeather(day: NormalizedDay, instant: number | null): BirthWeather {
  const base = {
    hourly: day.hourly,
    daily: day.daily,
    source: { kind: "reanalysis", model: "ERA5" },
  } as const;

  if (instant === null) return { ...base, selected: null, birthPrecipitation: null };

  const seconds = instant / 1000;
  const distance = (timestamp: number) => Math.abs(timestamp - seconds);
  const nearest = day.hourly.reduce<BirthWeather["selected"]>(
    (best, point) => (!best || distance(point.timestamp) < distance(best.timestamp) ? point : best),
    null,
  );

  // La pluie de l'instant appartient à la première heure qui se termine après lui.
  const rainEnd = [...day.precipitationEndingAt.keys()].find((t) => t >= seconds && t - seconds < 3600);

  return {
    ...base,
    selected: nearest && distance(nearest.timestamp) <= 3600 ? nearest : null,
    birthPrecipitation: rainEnd === undefined ? null : (day.precipitationEndingAt.get(rainEnd) ?? null),
  };
}