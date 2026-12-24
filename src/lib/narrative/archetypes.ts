import type { ThemeId } from "@/lib/theme/weather-theme";

/** Portraits poétiques : un jeu d'ambiance, sans valeur scientifique. */
export type ArchetypeId = Exclude<ThemeId, `${string}Night`> | "clearNight";

/** Un ciel de nuit garde l'archétype de sa météo, sauf la nuit claire. */
export function getArchetypeId(theme: ThemeId): ArchetypeId {
  if (theme === "clearNight") return theme;
  return theme.replace(/Night$/, "") as ArchetypeId;
}