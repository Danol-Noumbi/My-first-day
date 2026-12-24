"use client";

import { useState, type PointerEvent } from "react";
import { useI18n } from "@/lib/i18n/context";
import { formatValue } from "@/lib/utils";
import type { HourlyPoint } from "@/types/weather";

const WIDTH = 320;
const HEIGHT = 150;
const PAD = { top: 14, bottom: 10, x: 8 };

type Dot = { x: number; y: number };

/** Courbe monotone (Fritsch-Carlson) : ne dépasse jamais les valeurs réelles. */
function smoothPath(dots: Dot[]): string {
  if (dots.length < 2) return "";
  const slopes = dots.slice(1).map((d, i) => (d.y - dots[i].y) / (d.x - dots[i].x));
  const tangents = dots.map((_, i) => {
    const before = slopes[i - 1] ?? slopes[i];
    const after = slopes[i] ?? before;
    return before * after <= 0 ? 0 : (2 * before * after) / (before + after);
  });
  return dots.slice(1).reduce((path, d, i) => {
    const from = dots[i];
    const third = (d.x - from.x) / 3;
    return `${path} C${from.x + third},${from.y + tangents[i] * third} ${d.x - third},${d.y - tangents[i + 1] * third} ${d.x},${d.y}`;
  }, `M${dots[0].x},${dots[0].y}`);
}

export function HourlyChart({
  hourly,
  selected,
}: {
  hourly: HourlyPoint[];
  selected: HourlyPoint | null;
}) {
  const { t, locale } = useI18n();
  const birthIndex = selected ? hourly.findIndex((p) => p.timestamp === selected.timestamp) : -1;
  const [active, setActive] = useState(
    birthIndex >= 0 ? birthIndex : Math.floor(hourly.length / 2),
  );

  const values = hourly.flatMap((p) => (p.temperature === null ? [] : [p.temperature]));
  if (!values.length) return null;

  const min = Math.min(...values);
  const max = Math.max(...values);
  const x = (i: number) => PAD.x + (i / Math.max(hourly.length - 1, 1)) * (WIDTH - 2 * PAD.x);
  const y = (value: number) =>
    max === min
      ? HEIGHT / 2
      : PAD.top + ((max - value) / (max - min)) * (HEIGHT - PAD.top - PAD.bottom);

  // Une heure absente coupe la courbe : rien n'est interpolé.
  const segments: Dot[][] = [[]];
  hourly.forEach((point, i) => {
    if (point.temperature === null) segments.push([]);
    else segments[segments.length - 1].push({ x: x(i), y: y(point.temperature) });
  });

  const degrees = (value: number | null) => formatValue(value, locale, " °C");
  const current = hourly[active] ?? hourly[0];

  const onPointer = (event: PointerEvent<SVGSVGElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const ratio = (((event.clientX - box.left) / box.width) * WIDTH - PAD.x) / (WIDTH - 2 * PAD.x);
    setActive(Math.min(hourly.length - 1, Math.max(0, Math.round(ratio * (hourly.length - 1)))));
  };

  const marker = (i: number, fill: string, radius: number) => {
    const value = hourly[i]?.temperature;
    return value === null || value === undefined ? null : (
      <circle
        cx={x(i)}
        cy={y(value)}
        r={radius}
        fill={fill}
        stroke="var(--theme-from)"
        strokeWidth="2"
      />
    );
  };

  return (
    <div className="glass flex flex-col gap-2 rounded-2xl p-4">
      <h2 className="font-serif text-2xl">{t.result.chart}</h2>
      <p className="flex items-baseline justify-between gap-2 tabular-nums">
        <span className="text-xl font-medium">
          {current.localTime} · {degrees(current.temperature)}
        </span>
        <span className="text-xs">
          {degrees(min)} → {degrees(max)}
        </span>
      </p>

      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        aria-hidden="true"
        className="w-full touch-pan-y overflow-visible"
        onPointerDown={onPointer}
        onPointerMove={onPointer}
      >
        {[PAD.top, HEIGHT - PAD.bottom].map((line) => (
          <line
            key={line}
            x1={0}
            x2={WIDTH}
            y1={line}
            y2={line}
            stroke="currentColor"
            opacity="0.15"
          />
        ))}
        <line
          x1={x(active)}
          x2={x(active)}
          y1={0}
          y2={HEIGHT}
          stroke="currentColor"
          opacity="0.35"
        />
        {segments.map((dots, i) =>
          dots.length === 1 ? (
            <circle key={i} cx={dots[0].x} cy={dots[0].y} r="1.5" fill="currentColor" />
          ) : (
            <path
              key={i}
              d={smoothPath(dots)}
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          ),
        )}
        {birthIndex >= 0 ? (
          <>
            <circle
              cx={x(birthIndex)}
              cy={y(hourly[birthIndex].temperature ?? min)}
              r="11"
              fill="var(--accent-warm)"
              opacity="0.3"
            />
            {marker(birthIndex, "var(--accent-warm)", 6)}
          </>
        ) : null}
        {active !== birthIndex ? marker(active, "currentColor", 4) : null}
      </svg>

      <div aria-hidden="true" className="flex justify-between text-xs tabular-nums">
        {[0, 0.25, 0.5, 0.75, 1].map((ratio) => (
          <span key={ratio}>
            {hourly[Math.round(ratio * (hourly.length - 1))].localTime.slice(0, 2)} h
          </span>
        ))}
      </div>

      <input
        type="range"
        min={0}
        max={hourly.length - 1}
        value={active}
        onChange={(event) => setActive(Number(event.target.value))}
        aria-label={t.result.pickHour}
        aria-valuetext={`${current.localTime}, ${degrees(current.temperature)}`}
        className="h-11 w-full cursor-pointer accent-(--accent-warm)"
      />
      {selected ? <p className="text-xs">{t.result.birthMarker}</p> : null}

      <details className="text-sm">
        <summary className="min-h-11 cursor-pointer content-center">{t.result.table}</summary>
        <table className="w-full tabular-nums">
          <thead>
            <tr className="text-left">
              <th scope="col">{t.result.hour}</th>
              <th scope="col" className="text-right">
                {t.result.temperature}
              </th>
            </tr>
          </thead>
          <tbody>
            {hourly.map((point) => (
              <tr
                key={point.timestamp}
                className={point.timestamp === selected?.timestamp ? "font-medium" : undefined}
              >
                <th scope="row" className="text-left font-[inherit]">
                  {point.localTime}
                </th>
                <td className="text-right">{degrees(point.temperature)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  );
}