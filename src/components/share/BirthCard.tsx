"use client";

import { SITE_HOST } from "@/lib/site";
import type { Ref } from "react";
import { WeatherBg } from "@/components/result/WeatherBg";
import { formatDate } from "@/lib/date/calendar";
import { useI18n } from "@/lib/i18n/context";
import { getArchetypeId } from "@/lib/narrative/archetypes";
import { generateCardStory } from "@/lib/narrative/generate-story";
import type { WeatherTheme } from "@/lib/theme/weather-theme";
import { themeToCssVars } from "@/lib/theme/weather-theme-mapper";
import type { BirthReport } from "@/types/api";
import type { BirthInput } from "@/types/birth";
import { CelestialTotem, sunAngle } from "./CelestialTotem";

export const CARD_WIDTH = 1080;
export const CARD_HEIGHT = 1920;

export interface BirthCardProps {
  birth: BirthInput;
  report: BirthReport;
  theme: WeatherTheme;
}

type Props = BirthCardProps & { name: string; ref?: Ref<HTMLDivElement> };

/** Composition 9:16 : chaque information n'apparaît qu'une fois. */
export function BirthCard({ birth, report, theme, name, ref }: Props) {
  const { t, locale } = useI18n();
  const { selected, daily } = report.weather;
  const { sun, moon } = report;
  const [from, via, to] = theme.gradient;
  const archetype = getArchetypeId(theme.id);
  const story = generateCardStory(
    {
      name,
      date: formatDate(birth.date, locale, { dateStyle: "long" }),
      time: birth.time,
      city: birth.place.name,
      temperature: selected?.temperature ?? null,
      temperatureMin: daily.temperatureMin,
      temperatureMax: daily.temperatureMax,
      code: report.themeCode,
    },
    t,
  );

  return (
    <div
      ref={ref}
      className="relative overflow-hidden font-sans"
      style={{
        ...themeToCssVars(theme),
        width: CARD_WIDTH,
        height: CARD_HEIGHT,
        color: theme.text,
        background: `linear-gradient(180deg, ${from}, ${via} 50%, ${to})`,
      }}
    >
      {/* Le totem porte déjà l'astre : le fond ne le répète pas. */}
      <WeatherBg
        theme={{ ...theme, celestial: null }}
        moonPhase={moon.phase}
        southern={birth.place.latitude < 0}
        scale={3}
        animated={false}
      />

      <div className="relative flex h-full flex-col items-center px-[90px] pt-[100px] pb-[80px] text-center">
        <p className="font-serif text-[60px]">{t.app.name}</p>

        <div className="mt-[60px]">
          <CelestialTotem
            kind={archetype}
            moonPhase={moon.phase}
            southern={birth.place.latitude < 0}
            angle={sunAngle(birth.time, sun.sunrise, sun.sunset)}
            size={760}
          />
        </div>

        <p className="mt-[40px] text-[26px] tracking-[0.25em] uppercase">{t.story.archetype}</p>
        <p className="mt-3 font-serif text-[100px] leading-[1.1] italic">
          {t.archetypes[archetype]}
        </p>
        <p className="mt-4 font-serif text-[44px]">{t.mottos[archetype]}</p>

        <div className="mt-auto h-px w-[240px] bg-current opacity-40" />
        <p className="mt-[50px] font-serif text-[50px] leading-[1.35] text-balance wrap-break-word">
          {story}
        </p>
        <p className="mt-[36px] text-[28px] tabular-nums">
          {t.card.moon} : {t.moon[moon.name]}
          {sun.sunrise && sun.sunset ? `  ·  ${t.card.sun} : ${sun.sunrise} – ${sun.sunset}` : ""}
        </p>

        <p className="mt-[60px] text-[34px] font-medium">{SITE_HOST}</p>
        <p className="mt-2 text-[22px]">
          {selected ? `${t.card.valueNote.replace("{time}", selected.localTime)} · ` : ""}
          {t.card.credit}
        </p>
      </div>
    </div>
  );
}