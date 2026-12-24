import { useEffect, useState } from "react";
import { searchPlaces } from "@/lib/weather/geocoding";
import type { Place } from "@/types/birth";

export type SearchStatus = "idle" | "loading" | "success" | "error";

interface SearchResult {
  key: string;
  places: Place[];
  failed: boolean;
}

/** Recherche temporisée (300 ms) qui annule la requête précédente. */
export function usePlaceSearch(query: string, language: "fr" | "en", enabled: boolean) {
  const [result, setResult] = useState<SearchResult | null>(null);
  const [attempt, setAttempt] = useState(0);
  const trimmed = query.trim();
  const active = enabled && trimmed.length >= 2;
  const key = `${language}|${attempt}|${trimmed}`;

  useEffect(() => {
    if (!active) return;
    const controller = new AbortController();
    const timer = setTimeout(() => {
      searchPlaces(trimmed, language, controller.signal)
        .then((places) => {
          if (!controller.signal.aborted) setResult({ key, places, failed: false });
        })
        .catch(() => {
          if (!controller.signal.aborted) setResult({ key, places: [], failed: true });
        });
    }, 300);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [active, trimmed, language, key]);

  const current = active && result?.key === key ? result : null;
  const status: SearchStatus = !active
    ? "idle"
    : !current
      ? "loading"
      : current.failed
        ? "error"
        : "success";

  return { status, places: current?.places ?? [], retry: () => setAttempt((n) => n + 1) };
}