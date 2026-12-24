export type ThemeId =
  | "neutral"
  | "sunny"
  | "clearNight"
  | "partlyCloudy"
  | "partlyCloudyNight"
  | "overcast"
  | "overcastNight"
  | "rain"
  | "rainNight"
  | "storm"
  | "stormNight"
  | "snow"
  | "snowNight";

export type ThemeEffect = "none" | "clear" | "clouds" | "mist" | "rain" | "lightning" | "snow";

export interface Celestial {
  body: "sun" | "moon";
  /** Éclat de 0 à 1 : faible derrière les nuages. */
  strength: number;
}

export interface WeatherTheme {
  id: ThemeId;
  isDay: boolean;
  gradient: readonly [string, string, string];
  glass: string;
  glassBorder: string;
  /** Réservé au décor et aux grands éléments, pas au petit texte. */
  accent: string;
  text: string;
  /** Fond et texte des boutons principaux. */
  action: string;
  actionText: string;
  effect: ThemeEffect;
  celestial: Celestial | null;
  /** Couche de nuages en haut de l'écran. */
  topBand?: string;
}