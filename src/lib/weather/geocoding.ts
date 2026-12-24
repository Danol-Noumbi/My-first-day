import type { Place } from "@/types/birth";

const ENDPOINT = "https://geocoding-api.open-meteo.com/v1/search";

/** Forme brute de l'API : elle ne sort pas de ce fichier. */
interface RawPlace {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  timezone?: string;
  country?: string;
  country_code?: string;
  admin1?: string;
}

export async function searchPlaces(
  query: string,
  language: "fr" | "en",
  signal?: AbortSignal,
): Promise<Place[]> {
  const params = new URLSearchParams({ name: query, count: "6", language, format: "json" });
  const response = await fetch(`${ENDPOINT}?${params}`, { signal });
  if (!response.ok) throw new Error(`Geocoding ${response.status}`);

  const body = (await response.json()) as { results?: RawPlace[] };

  // Sans fuseau IANA, l'heure locale serait fausse : on écarte le résultat.
  return (body.results ?? []).flatMap((raw) =>
    raw.timezone
      ? [{
          id: raw.id,
          name: raw.name,
          country: raw.country ?? "",
          countryCode: raw.country_code ?? "",
          admin1: raw.admin1,
          latitude: raw.latitude,
          longitude: raw.longitude,
          timezone: raw.timezone,
        }]
      : [],
  );
}

export function placeDetails(place: Place): string {
  return [place.admin1 !== place.name ? place.admin1 : undefined, place.country]
    .filter(Boolean)
    .join(", ");
}