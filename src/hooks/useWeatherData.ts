import { useEffect, useState } from "react";
import type { ApiErrorCode, BirthReport, BirthWeatherResponse } from "@/types/api";
import type { BirthInput } from "@/types/birth";

export type WeatherState =
  | { status: "loading" }
  | { status: "success"; report: BirthReport }
  | { status: "error"; error: ApiErrorCode };

function toQuery({ date, time, place }: BirthInput): string {
  const params = new URLSearchParams({
    date,
    lat: place.latitude.toFixed(4),
    lon: place.longitude.toFixed(4),
    tz: place.timezone,
  });
  if (time) params.set("time", time);
  return params.toString();
}

export function useWeatherData(birth: BirthInput) {
  const [attempt, setAttempt] = useState(0);
  const query = toQuery(birth);
  const key = `${attempt}|${query}`;
  const [result, setResult] = useState<{ key: string; state: WeatherState } | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const save = (state: WeatherState) => {
      if (!controller.signal.aborted) setResult({ key, state });
    };

    fetch(`/api/birth-weather?${query}`, { signal: controller.signal })
      .then((response) => response.json() as Promise<BirthWeatherResponse>)
      .then((body) =>
        save(body.ok ? { status: "success", report: body.data } : { status: "error", error: body.error }),
      )
      .catch(() => save({ status: "error", error: "UPSTREAM_ERROR" }));

    return () => controller.abort();
  }, [query, key]);

  const state: WeatherState = result?.key === key ? result.state : { status: "loading" };
  return { state, retry: () => setAttempt((n) => n + 1) };
}