"use client";

import { CloudRain, Sunrise, Wind } from "lucide-react";
import type { ReactNode } from "react";
import { MoonDisc } from "./MoonDisc";
import { useI18n } from "@/lib/i18n/context";
import { getCompassId } from "@/lib/narrative/generate-story";
import { formatValue } from "@/lib/utils";
import type { BirthReport } from "@/types/api";

function Detail({
  title,
  icon,
  value,
  note,
}: {
  title: string;
  icon: ReactNode;
  value: string;
  note: string;
}) {
  return (
    <div className="glass flex min-w-0 flex-col gap-1 rounded-2xl p-4">
      <h3 className="flex items-center gap-2 text-xs">
        <span aria-hidden="true">{icon}</span>
        {title}
      </h3>
      <p className="text-base font-medium tabular-nums wrap-break-word min-[360px]:text-xl">{value}</p>
      <p className="text-xs">{note}</p>
    </div>
  );
}

export function WeatherDetails({ report, latitude }: { report: BirthReport; latitude: number }) {
  const { t, locale } = useI18n();
  const { weather, sun, moon } = report;
  const { selected, daily, hourly } = weather;

  // Sans heure de naissance : amplitude du vent, seulement si toutes les heures existent.
  const speeds = hourly.map((point) => point.windSpeed);
  const complete = speeds.every((speed): speed is number => speed !== null) && speeds.length > 0;
  const windValue = selected
    ? formatValue(selected.windSpeed, locale, " km/h", 0)
    : complete
      ? `${Math.round(Math.min(...speeds))}–${Math.round(Math.max(...speeds))} km/h`
      : "—";
  const windNote =
    selected?.windDirection !== null && selected?.windDirection !== undefined
      ? `${t.result.windFrom} ${t.compass[getCompassId(selected.windDirection)]}`
      : selected
        ? ""
        : t.result.overDay;

  const day = `${t.result.rainDay} : ${formatValue(daily.precipitationSum, locale, " mm")}`;

  return (
    <section aria-label={t.result.details} className="grid grid-cols-2 gap-3">
      <Detail
        title={t.result.wind}
        icon={<Wind className="size-4" />}
        value={windValue}
        note={windNote}
      />
      <Detail
        title={t.result.rain}
        icon={<CloudRain className="size-4" />}
        value={formatValue(
          selected ? weather.birthPrecipitation : daily.precipitationSum,
          locale,
          " mm",
        )}
        note={selected ? `${t.result.rainHour}. ${day}` : t.result.overDay}
      />
      <Detail
        title={t.result.sun}
        icon={<Sunrise className="size-4" />}
        value={
          sun.polar ? t.result.polar[sun.polar] : `${sun.sunrise ?? "—"} / ${sun.sunset ?? "—"}`
        }
        note={t.result.localTime}
      />
      <Detail
        title={t.result.moon}
        icon={<MoonDisc phase={moon.phase} southern={latitude < 0} size={40} />}
        value={t.moon[moon.name]}
        note={`${t.result.illuminated} : ${Math.round(moon.illumination * 100)} %`}
      />
    </section>
  );
}