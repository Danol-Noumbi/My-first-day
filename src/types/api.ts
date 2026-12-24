import type { MoonData, SunData } from "./astronomy";
import type { BirthWeather } from "./weather";

export type ApiErrorCode =
  | "INVALID_INPUT"
  | "DATE_OUT_OF_RANGE"
  | "DATA_NOT_YET_AVAILABLE"
  | "RATE_LIMITED"
  | "UPSTREAM_ERROR";

export interface BirthReport {
  weather: BirthWeather;
  sun: SunData;
  moon: MoonData;
  isDay: boolean;
  themeCode: number | null;
}

export type BirthWeatherResponse =
  | { ok: true; data: BirthReport }
  | { ok: false; error: ApiErrorCode };