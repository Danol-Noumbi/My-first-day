"use client";

import { motion, useReducedMotion } from "framer-motion";
import {
  CloudRain,
  Droplets,
  ThermometerSun,
  ThermometerSnowflake,
  Thermometer,
} from "lucide-react";
import { GlassBadge } from "@/components/ui/GlassBadge";
import { useI18n } from "@/lib/i18n/context";
import { getConditionId } from "@/lib/narrative/generate-story";
import { formatValue } from "@/lib/utils";
import type { BirthWeather } from "@/types/weather";

export function WeatherSummary({ weather, code }: { weather: BirthWeather; code: number | null }) {
  const { t, locale } = useI18n();
  const reducedMotion = useReducedMotion();
  const { selected, daily } = weather;
  const degrees = (value: number | null) => formatValue(value, locale, "°", 0);
  const icon = "size-5";

  const badges = selected
    ? [
        {
          label: t.result.feelsLike,
          value: degrees(selected.apparentTemperature),
          icon: <Thermometer className={icon} />,
        },
        {
          label: t.result.humidity,
          value: formatValue(selected.humidity, locale, " %", 0),
          icon: <Droplets className={icon} />,
        },
      ]
    : [
        {
          label: t.result.minimum,
          value: degrees(daily.temperatureMin),
          icon: <ThermometerSnowflake className={icon} />,
        },
        {
          label: t.result.maximum,
          value: degrees(daily.temperatureMax),
          icon: <ThermometerSun className={icon} />,
        },
        {
          label: t.result.rainDay,
          value: formatValue(daily.precipitationSum, locale, " mm"),
          icon: <CloudRain className={icon} />,
        },
      ];

  return (
    <section aria-label={t.result.summary} className="flex flex-col items-center gap-3 text-center">
      {selected ? (
        <p className="text-8xl font-light tabular-nums">{degrees(selected.temperature)}</p>
      ) : null}
      <p className="font-serif text-3xl italic">{t.conditions[getConditionId(code)]}</p>
      <p className="text-sm">
        {selected ? `${t.result.valueAt} ${selected.localTime}` : t.result.wholeDay}
      </p>
      <div className="mt-2 flex flex-wrap justify-center gap-3 text-left">
        {badges.map((badge, index) => (
          <motion.div
            key={badge.label}
            initial={reducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 * (index + 1) }}
          >
            <GlassBadge {...badge} />
          </motion.div>
        ))}
      </div>
    </section>
  );
}