import { toLocal } from "@/lib/date/timezone";
import type { DailySummary, HourlyPoint } from "@/types/weather";
import type { RawArchive } from "./open-meteo";

export interface NormalizedDay {
  /** Heures de la journée locale : 23, 24 ou 25 points. */
  hourly: HourlyPoint[];
  daily: DailySummary;
  /** Pluie (mm) tombée pendant l'heure qui se termine à `timestamp`. */
  precipitationEndingAt: Map<number, number | null>;
}

const valueAt = (values: Array<number | null> | undefined, index: number) => values?.[index] ?? null;

/** Une statistique sur une journée incomplète serait trompeuse : on renvoie null. */
function complete(values: Array<number | null>): number[] | null {
  return values.length && values.every((v): v is number => v !== null) ? values : null;
}

/** Code le plus fréquent ; à égalité, le plus marqué. */
function dominantCode(codes: number[]): number {
  const count = new Map<number, number>();
  for (const code of codes) count.set(code, (count.get(code) ?? 0) + 1);
  return [...count].sort((a, b) => b[1] - a[1] || b[0] - a[0])[0][0];
}

export function normalizeDay(raw: RawArchive, date: string, timeZone: string): NormalizedDay {
  const { hourly: data } = raw;
  const precipitationEndingAt = new Map(
    data.time.map((timestamp, i) => [timestamp, valueAt(data.precipitation, i)]),
  );

  const hourly = data.time.flatMap<HourlyPoint>((timestamp, i) => {
    const local = toLocal(timestamp * 1000, timeZone);
    if (local.date !== date) return [];
    return [{
      timestamp,
      localTime: local.time,
      temperature: valueAt(data.temperature_2m, i),
      apparentTemperature: valueAt(data.apparent_temperature, i),
      humidity: valueAt(data.relative_humidity_2m, i),
      precipitation: valueAt(data.precipitation, i),
      weatherCode: valueAt(data.weather_code, i),
      windSpeed: valueAt(data.wind_speed_10m, i),
      windDirection: valueAt(data.wind_direction_10m, i),
    }];
  });

  const temperatures = complete(hourly.map((p) => p.temperature));
  const codes = complete(hourly.map((p) => p.weatherCode));
  // La pluie de l'heure commençant à t est horodatée t + 1 h.
  const rain = complete(hourly.map((p) => precipitationEndingAt.get(p.timestamp + 3600) ?? null));

  return {
    hourly,
    precipitationEndingAt,
    daily: {
      temperatureMin: temperatures && Math.min(...temperatures),
      temperatureMax: temperatures && Math.max(...temperatures),
      precipitationSum: rain && Math.round(rain.reduce((a, b) => a + b, 0) * 10) / 10,
      weatherCode: codes && dominantCode(codes),
    },
  };
}