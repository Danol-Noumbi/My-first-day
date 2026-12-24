"use client";

import { useI18n, type Locale } from "@/lib/i18n/context";
import { cn } from "@/lib/utils";

const LOCALES: readonly Locale[] = ["fr", "en"];

export function AppHeader() {
  const { t, selected, setLocale } = useI18n();

  return (
    <header className="flex items-center justify-between gap-4">
      <span className="font-serif text-2xl">{t.app.name}</span>
      <div role="group" aria-label={t.language.label} className="glass relative flex rounded-full p-1">
        {/* La pastille glisse d'une langue à l'autre. */}
        <span
          aria-hidden="true"
          className={cn(
            "absolute top-1 left-1 size-11 rounded-full bg-(--theme-action)",
            "transition-transform duration-500 ease-in-out",
            selected === "en" && "translate-x-11",
          )}
        />
        {LOCALES.map((code) => (
          <button
            key={code}
            type="button"
            lang={code}
            aria-pressed={selected === code}
            onClick={() => selected !== code && setLocale(code)}
            className={cn(
              "relative size-11 cursor-pointer rounded-full text-xs font-medium uppercase",
              "transition-colors duration-500",
              selected === code && "text-(--theme-action-text)",
            )}
          >
            {code}
          </button>
        ))}
      </div>
    </header>
  );
}