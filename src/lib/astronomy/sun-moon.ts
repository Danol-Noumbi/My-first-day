import * as SunCalc from "suncalc";
import { localToInstant, offsetAt, toLocal } from "@/lib/date/timezone";
import type { MoonData, MoonPhaseName, SunData } from "@/types/astronomy";

const PHASES: MoonPhaseName[] = [
  "newMoon", "waxingCrescent", "firstQuarter", "waxingGibbous",
  "fullMoon", "waningGibbous", "lastQuarter", "waningCrescent",
];

export function getSunData(
  date: string,
  latitude: number,
  longitude: number,
  timeZone: string,
): SunData {
  const noon = localToInstant(date, "12:00", timeZone);
  const utcOffsetMinutes = offsetAt(noon, timeZone) / 60_000;
  const times = SunCalc.getTimes(new Date(noon), latitude, longitude, 0, utcOffsetMinutes);
  const format = (value: Date | null) =>
    value && !Number.isNaN(value.getTime()) ? toLocal(value.getTime(), timeZone).time : null;

  return {
    sunrise: format(times.sunrise),
    sunset: format(times.sunset),
    polar: times.alwaysUp ? "day" : times.alwaysDown ? "night" : null,
  };
}

/** Bord supérieur du soleil au-dessus de l'horizon (angles SunCalc 2 en degrés). */
export function isDaylight(instant: number, latitude: number, longitude: number): boolean {
  return SunCalc.getPosition(new Date(instant), latitude, longitude).altitude > -0.833;
}

export function getMoonData(instant: number): MoonData {
  const { phase, fraction } = SunCalc.getMoonIllumination(new Date(instant));
  return { phase, illumination: fraction, name: PHASES[Math.round(phase * 8) % 8] };
}