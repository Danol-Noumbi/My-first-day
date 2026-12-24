"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import { daysInMonth, formatDate, monthOffset, toIso } from "@/lib/date/calendar";
import { useI18n } from "@/lib/i18n/context";
import { PickGrid } from "./PickGrid";

interface CalendarProps {
  value: string;
  min: string;
  max: string;
  onSelect: (date: string) => void;
}

type View = "year" | "month" | "day";

const range = (length: number, start = 0) => Array.from({ length }, (_, i) => start + i);
const navClass =
  "flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-full disabled:opacity-30";

/** Année, puis mois, puis jour : trois touches suffisent pour une date de naissance. */
export function Calendar({ value, min, max, onSelect }: CalendarProps) {
  const { t, locale } = useI18n();
  const [view, setView] = useState<View>(value ? "day" : "year");
  const [year, setYear] = useState(value ? Number(value.slice(0, 4)) : 2000);
  const [month, setMonth] = useState(value ? Number(value.slice(5, 7)) - 1 : 0);
  // Les flèches du haut gardent le focus ; un choix dans la grille le déplace.
  const [focusGrid, setFocusGrid] = useState(true);
  const firstDay = locale === "fr" ? 1 : 0;

  const minMonth = min.slice(0, 7);
  const maxMonth = max.slice(0, 7);
  const monthKey = toIso(year, month, 1).slice(0, 7);

  const goTo = (next: View) => {
    setFocusGrid(true);
    setView(next);
  };

  const shiftMonth = (step: number) => {
    const next = new Date(Date.UTC(year, month + step, 1));
    const key = next.toISOString().slice(0, 7);
    if (key < minMonth || key > maxMonth) return;
    setFocusGrid(false);
    setYear(next.getUTCFullYear());
    setMonth(next.getUTCMonth());
  };

  return (
    <div
      onKeyDown={(event) => {
        if (view !== "day") return;
        if (event.key === "PageUp") shiftMonth(-1);
        if (event.key === "PageDown") shiftMonth(1);
      }}
    >
      {view === "day" ? (
        <>
          <div className="flex items-center justify-between">
            <button
              type="button"
              className={navClass}
              aria-label={t.calendar.previous}
              disabled={monthKey <= minMonth}
              onClick={() => shiftMonth(-1)}
            >
              <ChevronLeft aria-hidden="true" />
            </button>
            <button
              type="button"
              className="min-h-11 cursor-pointer font-serif text-2xl capitalize"
              onClick={() => goTo("year")}
            >
              {formatDate(toIso(year, month, 1), locale, { month: "long", year: "numeric" })}
            </button>
            <button
              type="button"
              className={navClass}
              aria-label={t.calendar.next}
              disabled={monthKey >= maxMonth}
              onClick={() => shiftMonth(1)}
            >
              <ChevronRight aria-hidden="true" />
            </button>
          </div>
          <div
            aria-hidden="true"
            className="grid grid-cols-7 gap-1 px-1 text-center text-xs uppercase"
          >
            {range(7).map((i) => (
              // Le 7 janvier 2024 était un dimanche.
              <span key={i}>
                {formatDate(toIso(2024, 0, 7 + i + firstDay), locale, { weekday: "narrow" })}
              </span>
            ))}
          </div>
          <PickGrid
            key={monthKey}
            label={formatDate(toIso(year, month, 1), locale, { month: "long", year: "numeric" })}
            columns={7}
            offset={monthOffset(year, month, firstDay)}
            autoFocus={focusGrid}
            onPick={(day) => onSelect(toIso(year, month, day))}
            items={range(daysInMonth(year, month), 1).map((day) => {
              const iso = toIso(year, month, day);
              return {
                value: day,
                label: String(day),
                ariaLabel: formatDate(iso, locale, { dateStyle: "long" }),
                disabled: iso < min || iso > max,
                selected: iso === value,
              };
            })}
          />
        </>
      ) : (
        <>
          <button
            type="button"
            className="min-h-11 w-full cursor-pointer font-serif text-2xl"
            onClick={() => goTo("year")}
          >
            {view === "year" ? t.calendar.year : year}
          </button>
          {view === "year" ? (
            <div className="max-h-[45dvh] overflow-y-auto">
              <PickGrid
                key="years"
                label={t.calendar.year}
                columns={4}
                preferred={year}
                autoFocus={focusGrid}
                onPick={(picked) => {
                  setYear(picked);
                  goTo("month");
                }}
                items={range(
                  Number(max.slice(0, 4)) - Number(min.slice(0, 4)) + 1,
                  Number(min.slice(0, 4)),
                ).map((item) => ({
                  value: item,
                  label: String(item),
                  disabled: false,
                  selected: value !== "" && item === Number(value.slice(0, 4)),
                }))}
              />
            </div>
          ) : (
            <PickGrid
              key={`months-${year}`}
              label={t.calendar.month}
              columns={3}
              autoFocus={focusGrid}
              onPick={(picked) => {
                setMonth(picked);
                goTo("day");
              }}
              items={range(12).map((item) => {
                const key = toIso(year, item, 1).slice(0, 7);
                return {
                  value: item,
                  label: formatDate(toIso(year, item, 1), locale, { month: "short" }),
                  ariaLabel: formatDate(toIso(year, item, 1), locale, {
                    month: "long",
                    year: "numeric",
                  }),
                  disabled: key < minMonth || key > maxMonth,
                  selected: value.startsWith(key),
                };
              })}
            />
          )}
        </>
      )}
    </div>
  );
}