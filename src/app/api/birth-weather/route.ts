import type { NextRequest } from "next/server";
import { getMoonData, getSunData, isDaylight } from "@/lib/astronomy/sun-moon";
import { addDays, ERA5_DELAY_DAYS } from "@/lib/date/calendar";
import { isValidTimeZone, localToInstant, toLocal } from "@/lib/date/timezone";
import { MIN_BIRTH_DATE } from "@/lib/utils";
import { normalizeDay } from "@/lib/weather/normalize";
import { fetchArchive, OpenMeteoError } from "@/lib/weather/open-meteo";
import { selectBirthWeather } from "@/lib/weather/select-birth-weather";
import type { ApiErrorCode, BirthReport, BirthWeatherResponse } from "@/types/api";

const STATUS: Record<ApiErrorCode, number> = {
  INVALID_INPUT: 400,
  DATE_OUT_OF_RANGE: 422,
  DATA_NOT_YET_AVAILABLE: 404,
  RATE_LIMITED: 429,
  UPSTREAM_ERROR: 502,
};

function fail(error: ApiErrorCode) {
  return Response.json({ ok: false, error } satisfies BirthWeatherResponse, {
    status: STATUS[error],
    headers: { "Cache-Control": "no-store" },
  });
}

function coordinate(value: string | null, limit: number): number | null {
  if (!value?.trim()) return null;
  const number = Number(value);
  // 4 décimales (environ 10 m) : la clé de cache reste stable.
  return Number.isFinite(number) && Math.abs(number) <= limit
    ? Math.round(number * 1e4) / 1e4
    : null;
}

/** Refuse les dates impossibles comme le 30 février. */
function isRealDate(date: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const parsed = new Date(`${date}T12:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(date);
}

/** Paramètres : date, time (facultatif), lat, lon, tz. Aucun nom n'est transmis. */
export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams;
  const date = query.get("date") ?? "";
  const time = query.get("time");
  const timeZone = query.get("tz") ?? "";
  const latitude = coordinate(query.get("lat"), 90);
  const longitude = coordinate(query.get("lon"), 180);

  if (
    !isRealDate(date) ||
    (time !== null && !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) ||
    !isValidTimeZone(timeZone) ||
    latitude === null ||
    longitude === null
  ) {
    return fail("INVALID_INPUT");
  }

  const today = toLocal(Date.now(), timeZone).date;
  if (date < MIN_BIRTH_DATE || date > today) return fail("DATE_OUT_OF_RANGE");
  if (date > addDays(today, -ERA5_DELAY_DAYS)) return fail("DATA_NOT_YET_AVAILABLE");

  let day;
  try {
    day = normalizeDay(await fetchArchive(latitude, longitude, date), date, timeZone);
  } catch (error) {
    console.error("birth-weather", error);
    return fail(
      error instanceof OpenMeteoError && error.status === 429 ? "RATE_LIMITED" : "UPSTREAM_ERROR",
    );
  }

  const instant = time === null ? null : localToInstant(date, time, timeZone);
  const weather = selectBirthWeather(day, instant);

  if (day.hourly.every((point) => point.temperature === null)) {
    return fail("DATA_NOT_YET_AVAILABLE");
  }
  // Ex. 1er janvier 1940 à l'est de Greenwich : la première heure précède l'archive.
  if (instant !== null && !weather.selected) return fail("DATE_OUT_OF_RANGE");
  if (weather.selected && weather.selected.temperature === null) {
    return fail("DATA_NOT_YET_AVAILABLE");
  }

  const reference = instant ?? localToInstant(date, "12:00", timeZone);
  const report: BirthReport = {
    weather,
    sun: getSunData(date, latitude, longitude, timeZone),
    moon: getMoonData(reference),
    // Position réelle du soleil : saisons et heure d'été comprises. Sans heure : le jour.
    isDay: instant === null || isDaylight(instant, latitude, longitude),
    themeCode: weather.selected ? weather.selected.weatherCode : weather.daily.weatherCode,
  };

  // Cache d'un an réservé aux données anciennes et complètes (les récentes sont révisées).
  const isFinal =
    date <= addDays(today, -92) &&
    day.daily.temperatureMin !== null &&
    day.daily.precipitationSum !== null &&
    day.daily.weatherCode !== null;

  return Response.json({ ok: true, data: report } satisfies BirthWeatherResponse, {
    headers: {
      "Cache-Control": isFinal
        ? "public, s-maxage=31536000, immutable"
        : "public, s-maxage=3600",
    },
  });
}