/** Calculs sur des dates civiles "YYYY-MM-DD", en UTC pour ignorer les fuseaux. */
export const ERA5_DELAY_DAYS = 5;

export function toIso(year: number, month: number, day: number): string {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function addDays(iso: string, days: number): string {
  const date = new Date(`${iso}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
}

/** Cases vides avant le 1er du mois. `firstDay` : 0 = dimanche, 1 = lundi. */
export function monthOffset(year: number, month: number, firstDay: 0 | 1): number {
  return (new Date(Date.UTC(year, month, 1)).getUTCDay() - firstDay + 7) % 7;
}

export function formatDate(iso: string, locale: string, options: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat(locale, { ...options, timeZone: "UTC" }).format(
    new Date(`${iso}T12:00:00Z`),
  );
}