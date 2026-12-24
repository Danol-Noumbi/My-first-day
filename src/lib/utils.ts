import { addDays, ERA5_DELAY_DAYS } from "./date/calendar";

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

/** Début de l'archive Open-Meteo. */
export const MIN_BIRTH_DATE = "1940-01-01";

export type BirthDateError = "required" | "future" | "tooRecent" | "tooOld";

/** Date du jour de l'utilisateur au format "YYYY-MM-DD". */
export function todayIso(now = new Date()): string {
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

/** Dernière date couverte par l'archive ERA5. */
export function latestBirthDate(today = todayIso()): string {
  return addDays(today, -ERA5_DELAY_DAYS);
}

/** Les dates ISO se comparent correctement comme des chaînes. */
export function validateBirthDate(date: string, today = todayIso()): BirthDateError | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return "required";
  if (date > today) return "future";
  if (date > latestBirthDate(today)) return "tooRecent";
  if (date < MIN_BIRTH_DATE) return "tooOld";
  return null;
}

/** "—" pour une valeur absente : elle n'est jamais remplacée par zéro. */
export function formatValue(
  value: number | null,
  locale: string,
  unit: string,
  digits = 1,
): string {
  if (value === null) return "—";
  return `${new Intl.NumberFormat(locale, { maximumFractionDigits: digits }).format(value)}${unit}`;
}