import type { CSSProperties } from "react";
import type { ThemeId, WeatherTheme } from "./weather-theme";
import { WEATHER_THEMES } from "./weather-theme-config";

const between = (value: number, min: number, max: number) =>
  value >= min && value <= max;

function skyOf(code: number | null) {
  if (code === null) return null;
  if (code === 0 || code === 1) return "clear";
  if (code === 2) return "partlyCloudy";
  if (code === 3 || code === 45 || code === 48) return "overcast";
  if (between(code, 51, 67) || between(code, 80, 82)) return "rain";
  if (between(code, 71, 77) || code === 85 || code === 86) return "snow";
  if (code === 95 || code === 96 || code === 97 || code === 99) return "storm";
  return null;
}

/** `isDay` doit venir du calcul astronomique, jamais d'une heure fixe. */
export function getThemeId(code: number | null, isDay: boolean): ThemeId {
  const sky = skyOf(code);
  if (!sky) return "neutral";
  if (sky === "clear") return isDay ? "sunny" : "clearNight";
  return isDay ? sky : `${sky}Night`;
}

export function getWeatherTheme(code: number | null, isDay: boolean): WeatherTheme {
  return WEATHER_THEMES[getThemeId(code, isDay)];
}

/** Variables CSS à poser sur le conteneur : les composants ne lisent qu'elles. */
export function themeToCssVars(theme: WeatherTheme): CSSProperties {
  const [from, via, to] = theme.gradient;
  return {
    "--theme-from": from,
    "--theme-via": via,
    "--theme-to": to,
    "--theme-glass": theme.glass,
    "--theme-glass-border": theme.glassBorder,
    "--theme-accent": theme.accent,
    "--theme-text": theme.text,
    "--theme-action": theme.action,
    "--theme-action-text": theme.actionText,
  } as CSSProperties;
}