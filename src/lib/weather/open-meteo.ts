import { addDays } from "@/lib/date/calendar";
import { MIN_BIRTH_DATE } from "@/lib/utils";

const ENDPOINT = "https://archive-api.open-meteo.com/v1/archive";

const VARIABLES = [
  "temperature_2m",
  "apparent_temperature",
  "relative_humidity_2m",
  "precipitation",
  "weather_code",
  "wind_speed_10m",
  "wind_direction_10m",
] as const;

/** Forme brute de l'API : seul normalize.ts doit la lire. */
export type RawArchive = {
  hourly: { time: number[] } & Record<(typeof VARIABLES)[number], Array<number | null>>;
};

export class OpenMeteoError extends Error {
  constructor(readonly status: number) {
    super(`Open-Meteo ${status}`);
  }
}

/**
 * Demande les heures en UTC, avec un jour de marge de chaque côté :
 * la journée locale est découpée ensuite avec le fuseau IANA.
 */
export async function fetchArchive(
  latitude: number,
  longitude: number,
  date: string,
): Promise<RawArchive> {
  const previous = addDays(date, -1);
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    start_date: previous < MIN_BIRTH_DATE ? MIN_BIRTH_DATE : previous,
    end_date: addDays(date, 1),
    hourly: VARIABLES.join(","),
    // Un seul modèle : toutes les années sont comparables.
    models: "era5",
    timeformat: "unixtime",
    timezone: "GMT",
  });

  const response = await fetch(`${ENDPOINT}?${params}`, { signal: AbortSignal.timeout(10_000) });
  if (!response.ok) throw new OpenMeteoError(response.status);

  const body = (await response.json()) as RawArchive;
  if (!Array.isArray(body.hourly?.time)) throw new OpenMeteoError(502);
  return body;
}