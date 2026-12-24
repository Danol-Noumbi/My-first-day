export type MoonPhaseName =
  | "newMoon"
  | "waxingCrescent"
  | "firstQuarter"
  | "waxingGibbous"
  | "fullMoon"
  | "waningGibbous"
  | "lastQuarter"
  | "waningCrescent";

export interface SunData {
  /** "HH:mm" locale ; null si le soleil ne se lève pas ce jour-là. */
  sunrise: string | null;
  sunset: string | null;
  polar: "day" | "night" | null;
}

export interface MoonData {
  /** 0 = nouvelle lune, 0.5 = pleine lune. */
  phase: number;
  /** Fraction éclairée, de 0 à 1. */
  illumination: number;
  name: MoonPhaseName;
}