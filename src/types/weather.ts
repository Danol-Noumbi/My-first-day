export type DataSourceKind = "observation" | "reanalysis" | "estimate";

export interface DataSource {
  kind: DataSourceKind;
  model: "ERA5";
}

/** Une heure de la journée. `null` signifie "valeur absente", jamais zéro. */
export interface HourlyPoint {
  /** Instant UTC en secondes (Unix). */
  timestamp: number;
  /** Heure locale "HH:mm" dans le fuseau du lieu. */
  localTime: string;
  temperature: number | null;
  apparentTemperature: number | null;
  humidity: number | null;
  /** Cumul de l'heure précédant `timestamp`, en mm. */
  precipitation: number | null;
  weatherCode: number | null;
  windSpeed: number | null;
  windDirection: number | null;
}

export interface DailySummary {
  temperatureMin: number | null;
  temperatureMax: number | null;
  precipitationSum: number | null;
  weatherCode: number | null;
}

export interface BirthWeather {
  /** 23, 24 ou 25 heures selon les changements d'heure. */
  hourly: HourlyPoint[];
  /** Heure la plus proche de la naissance ; null si l'heure est inconnue. */
  selected: HourlyPoint | null;
  /** Pluie (mm) de l'heure qui contient la naissance ; null si heure inconnue. */
  birthPrecipitation: number | null;
  daily: DailySummary;
  source: DataSource;
}