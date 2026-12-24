"use client";

import { Check, MapPin } from "lucide-react";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { Button } from "@/components/ui/Button";
import { usePlaceSearch } from "@/hooks/usePlaceSearch";
import { useI18n } from "@/lib/i18n/context";
import { placeDetails } from "@/lib/weather/geocoding";
import { cn } from "@/lib/utils";
import type { Place } from "@/types/birth";

interface LocationStepProps {
  value: Place | null;
  focusOnMount: boolean;
  onSelect: (place: Place | null) => void;
  onSubmit: () => void;
  onBack: () => void;
}

export function LocationStep({ value, focusOnMount, onSelect, onSubmit, onBack }: LocationStepProps) {
  const { t, locale } = useI18n();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState(value?.name ?? "");
  const [activeIndex, setActiveIndex] = useState(-1);
  const [dismissed, setDismissed] = useState(false);
  const { status, places, retry } = usePlaceSearch(query, locale, value === null);
  const expanded = !dismissed && status === "success" && places.length > 0;

  useEffect(() => {
    if (focusOnMount) inputRef.current?.focus();
  }, [focusOnMount]);

  const select = (place: Place) => {
    setQuery(place.name);
    setActiveIndex(-1);
    onSelect(place);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape") {
      setDismissed(true);
      return;
    }
    if (!places.length || value) return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      setDismissed(false);
      const step = event.key === "ArrowDown" ? 1 : -1;
      setActiveIndex((index) =>
        index < 0 && step < 0 ? places.length - 1 : (index + step + places.length) % places.length,
      );
    } else if (event.key === "Enter" && expanded) {
      event.preventDefault();
      select(places[activeIndex] ?? places[0]);
    }
  };

  const message =
    status === "loading"
      ? t.place.loading
      : status === "error"
        ? t.place.error
        : status === "success" && !places.length
          ? t.place.empty
          : expanded
            ? `${t.place.count} : ${places.length}`
            : "";

  return (
    <form
      noValidate
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
    >
      <h1 className="font-serif text-3xl">
        <label htmlFor="birth-place">{t.place.title}</label>
      </h1>
      <input
        ref={inputRef}
        id="birth-place"
        role="combobox"
        aria-expanded={expanded}
        aria-controls="birth-place-list"
        aria-autocomplete="list"
        aria-activedescendant={expanded && activeIndex >= 0 ? `place-${places[activeIndex]?.id}` : undefined}
        aria-describedby="birth-place-status"
        autoComplete="off"
        enterKeyHint="search"
        placeholder={t.place.placeholder}
        value={query}
        onKeyDown={onKeyDown}
        onChange={(event) => {
          setQuery(event.target.value);
          setActiveIndex(-1);
          setDismissed(false);
          if (value) onSelect(null);
        }}
        className="field"
      />

      <ul id="birth-place-list" role="listbox" aria-label={t.place.title} hidden={!expanded} className="flex flex-col gap-1">
        {places.map((place, index) => (
          <li
            key={place.id}
            id={`place-${place.id}`}
            role="option"
            aria-selected={index === activeIndex}
            // Évite que le champ perde le focus avant le clic.
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => select(place)}
            className={cn(
              "flex min-h-11 cursor-pointer items-center gap-3 rounded-xl px-3 py-2 hover:bg-white/70",
              index === activeIndex && "bg-white outline-2 outline-(--theme-action)",
            )}
          >
            <MapPin aria-hidden="true" className="size-4 shrink-0 text-(--accent-warm)" />
            <span className="min-w-0">
              <span className="block font-medium wrap-break-word">{place.name}</span>
              <span className="block text-xs wrap-break-word">{placeDetails(place)}</span>
            </span>
          </li>
        ))}
      </ul>

      <p id="birth-place-status" role="status" className={cn("text-sm", expanded && "sr-only")}>
        {value ? "" : message || t.place.hint}
      </p>
      {value ? (
        <p className="flex items-center gap-2 text-sm font-medium">
          <Check aria-hidden="true" className="size-4 shrink-0" />
          <span>
            {value.name}
            {placeDetails(value) ? `, ${placeDetails(value)}` : ""}
          </span>
        </p>
      ) : null}
      {status === "error" ? (
        <Button variant="glass" onClick={retry}>
          {t.actions.retry}
        </Button>
      ) : null}

      <div className="flex gap-3">
        <Button variant="glass" onClick={onBack}>
          {t.actions.back}
        </Button>
        <Button type="submit" variant="warm" disabled={!value} className="flex-1">
          {t.actions.continue}
        </Button>
      </div>
    </form>
  );
}