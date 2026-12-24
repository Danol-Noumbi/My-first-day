import type { Dictionary } from "@/lib/i18n/fr";

export type ConditionId = keyof Dictionary["conditions"];
export type MoodId = keyof Dictionary["story"]["moods"];
export type CompassId = keyof Dictionary["compass"];

export function getConditionId(code: number | null): ConditionId {
  if (code === null) return "unknown";
  if (code === 0) return "clear";
  if (code === 1) return "mostlyClear";
  if (code === 2) return "partlyCloudy";
  if (code === 3) return "overcast";
  if (code === 45 || code === 48) return "fog";
  if (code >= 51 && code <= 57) return "drizzle";
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) return "rain";
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return "snow";
  if (code >= 95 && code <= 99) return "storm";
  return "unknown";
}

export function getMoodId(temperature: number): MoodId {
  if (temperature < 0) return "icy";
  if (temperature < 10) return "cold";
  if (temperature < 17) return "cool";
  if (temperature < 25) return "mild";
  if (temperature < 33) return "warm";
  return "hot";
}

const COMPASS: CompassId[] = ["n", "ne", "e", "se", "s", "sw", "w", "nw"];

/** Direction d'où vient le vent. */
export function getCompassId(degrees: number): CompassId {
  return COMPASS[Math.round(degrees / 45) % 8];
}

interface StoryInput {
  date: string;
  time: string | null;
  city: string;
  temperature: number | null;
  temperatureMin: number | null;
  temperatureMax: number | null;
  code: number | null;
}

const fill = (template: string, values: Record<string, string>) =>
  template.replace(/\{(\w+)\}/g, (match, key: string) => values[key] ?? match);

const degrees = (value: number) => String(Math.round(value));

/** Chaque phrase n'est écrite que si ses données existent. */
export function generateStory(input: StoryInput, t: Dictionary): string {
  const { date, time, city, temperature, temperatureMin, temperatureMax, code } = input;
  const condition = getConditionId(code);
  const sentences: string[] = [];
  const opening = fill(time ? t.story.openingAtTime : t.story.openingDay, {
    date,
    time: time ?? "",
    city,
  });

  if (time && temperature !== null) {
    sentences.push(
      `${opening} ${fill(t.story.temperature, { value: degrees(temperature) })}.`,
      fill(t.story.atmosphere, { mood: t.story.moods[getMoodId(temperature)] }),
    );
  } else if (!time && temperatureMin !== null && temperatureMax !== null) {
    sentences.push(
      `${opening} ${fill(t.story.range, { min: degrees(temperatureMin), max: degrees(temperatureMax) })}.`,
    );
  } else {
    sentences.push(`${opening} ${t.story.noTemperature}.`);
  }

  if (condition !== "unknown") sentences.push(t.story.skies[condition]);
  return sentences.join(" ");
}

export interface CardStoryInput extends StoryInput {
  /** Vide si la personne n'a pas donné de prénom. */
  name: string;
}

/** Une seule phrase : la date, le lieu et la météo n'apparaissent qu'ici sur la carte. */
export function generateCardStory(input: CardStoryInput, t: Dictionary): string {
  const { name, date, time, temperature, temperatureMin, temperatureMax, code } = input;
  const s = t.cardStory;

  let measure = "";
  if (time && temperature !== null) {
    measure = fill(s.at, { value: degrees(temperature) });
  } else if (!time && temperatureMin !== null && temperatureMax !== null) {
    measure = fill(s.range, { min: degrees(temperatureMin), max: degrees(temperatureMax) });
  }

  const template = name ? (time ? s.named : s.namedDay) : time ? s.anonymous : s.anonymousDay;

  const sentence = fill(template, {
    name,
    date,
    time: time ?? "",
    city: input.city,
    sky: s.skies[getConditionId(code)],
    temperature: measure,
  });
  // Contractions françaises : « à Le Havre » devient « au Havre ».
  return sentence.replace(/\bà Le /g, "au ").replace(/\bà Les /g, "aux ");
}