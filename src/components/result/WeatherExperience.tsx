"use client";

import { ArrowLeft, Share2, Users } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { BirthCardPreview } from "@/components/share/BirthCardPreview";
import { AppHeader } from "@/components/ui/AppHeader";
import { Button } from "@/components/ui/Button";
import { LoadingScreen } from "@/components/ui/LoadingScreen";
import { useWeatherData } from "@/hooks/useWeatherData";
import { formatDate } from "@/lib/date/calendar";
import { useI18n } from "@/lib/i18n/context";
import { getArchetypeId } from "@/lib/narrative/archetypes";
import { generateStory } from "@/lib/narrative/generate-story";
import { WEATHER_THEMES } from "@/lib/theme/weather-theme-config";
import { getThemeId, themeToCssVars } from "@/lib/theme/weather-theme-mapper";
import type { BirthInput } from "@/types/birth";
import { BirthWatermark } from "./BirthWatermark";
import { HourlyChart } from "./HourlyChart";
import { ScrollStory } from "./ScrollStory";
import { WeatherBg } from "./WeatherBg";
import { WeatherDetails } from "./WeatherDetails";
import { WeatherSummary } from "./WeatherSummary";

export function WeatherExperience({ birth, onReset }: { birth: BirthInput; onReset: () => void }) {
  const { t, locale } = useI18n();
  const { state, retry } = useWeatherData(birth);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [soon, setSoon] = useState(false);
  const [sharing, setSharing] = useState(false);

  const report = state.status === "success" ? state.report : null;
  const themeId = report ? getThemeId(report.themeCode, report.isDay) : "neutral";
  const theme = WEATHER_THEMES[themeId];
  const date = formatDate(birth.date, locale, { dateStyle: "long" });

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    if (report) headingRef.current?.focus({ preventScroll: true });
  }, [report]);

  const actions = [
    { label: t.result.share, icon: Share2, variant: "primary" },
    { label: t.result.compare, icon: Users, variant: "glass" },
  ] as const;

  return (
    <main
      style={themeToCssVars(theme)}
      className="theme-surface grain min-h-dvh overflow-x-clip px-4 py-4"
    >
      {report ? (
        <WeatherBg
          theme={theme}
          moonPhase={report.moon.phase}
          southern={birth.place.latitude < 0}
        />
      ) : null}

      <div className="mx-auto flex max-w-md flex-col gap-8">
        <div className="flex flex-col gap-3">
          <AppHeader />
          <Button variant="glass" onClick={onReset} className="i18n-fade self-start">
            <ArrowLeft aria-hidden="true" className="size-4" />
            {t.actions.newSearch}
          </Button>
        </div>

        {state.status === "loading" ? <LoadingScreen /> : null}

        {state.status === "error" ? (
          <div className="glass flex flex-col gap-3 rounded-3xl p-5">
            <p role="alert">{t.errors[state.error]}</p>
            <Button onClick={retry}>{t.actions.retry}</Button>
          </div>
        ) : null}

        {report ? (
          <>
            <BirthWatermark city={birth.place.name} date={birth.date} time={birth.time} />
            {/* Marge à droite : le filigrane ne recouvre pas le contenu. */}
            <div className="i18n-fade flex flex-col gap-8 pr-3">
              <div className="text-center">
                <h1
                  ref={headingRef}
                  tabIndex={-1}
                  className="font-serif text-4xl wrap-break-word outline-none"
                >
                  {birth.place.name}
                </h1>
                <p className="text-sm">
                  {date}
                  {birth.time ? ` · ${birth.time}` : ""}
                </p>
              </div>

              <WeatherSummary weather={report.weather} code={report.themeCode} />

              <ScrollStory
                subtitle={t.story.archetype}
                title={t.archetypes[getArchetypeId(themeId)]}
                text={generateStory(
                  {
                    date,
                    time: birth.time,
                    city: birth.place.name,
                    temperature: report.weather.selected?.temperature ?? null,
                    temperatureMin: report.weather.daily.temperatureMin,
                    temperatureMax: report.weather.daily.temperatureMax,
                    code: report.themeCode,
                  },
                  t,
                )}
              />

              <WeatherDetails report={report} latitude={birth.place.latitude} />
              <HourlyChart hourly={report.weather.hourly} selected={report.weather.selected} />

              <div className="flex flex-col gap-3">
                {actions.map(({ label, icon: Icon, variant }) => (
                  <Button
                    key={label}
                    variant={variant}
                    onClick={() => (variant === "primary" ? setSharing(true) : setSoon(true))}
                  >
                    <Icon aria-hidden="true" className="size-4" />
                    {label}
                  </Button>
                ))}
                <p role="status" className="text-center text-sm">
                  {soon ? t.result.soon : ""}
                </p>
              </div>

              <footer className="flex flex-col gap-1 pb-4 text-center text-xs">
                <p>{t.result.source}</p>
                <p>{t.attribution}</p>
              </footer>
            </div>

            {sharing ? (
              <BirthCardPreview
                birth={birth}
                report={report}
                theme={theme}
                onClose={() => setSharing(false)}
              />
            ) : null}
          </>
        ) : null}
      </div>
    </main>
  );
}