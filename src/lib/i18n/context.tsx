"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { en } from "./en";
import { fr, type Dictionary } from "./fr";

export type Locale = "fr" | "en";

/** Doit correspondre à la durée de .i18n-fade dans globals.css. */
const FADE_MS = 260;
const STORAGE_KEY = "myfirstday.locale";
const DICTIONARIES: Record<Locale, Dictionary> = { fr, en };
const listeners = new Set<() => void>();
let memoryLocale: Locale | null = null;

function readLocale(): Locale {
  if (memoryLocale) return memoryLocale;
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === "fr" || stored === "en") return stored;
  } catch {
    // Stockage bloqué (navigation privée) : on retombe sur le navigateur.
  }
  return navigator.language.toLowerCase().startsWith("fr") ? "fr" : "en";
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

interface I18nValue {
  locale: Locale;
  /** Langue choisie, avant même que le texte ait changé. */
  selected: Locale;
  setLocale: (locale: Locale) => void;
  t: Dictionary;
}

const I18nContext = createContext<I18nValue | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  // Le serveur rend en français, puis le client applique la préférence.
  const locale = useSyncExternalStore(subscribe, readLocale, (): Locale => "fr");

  // La pastille bouge tout de suite ; le texte change une fois effacé.
  const [pending, setPending] = useState<Locale | null>(null);
  const timer = useRef<number>(undefined);

  const setLocale = useCallback((next: Locale) => {
    window.clearTimeout(timer.current);
    setPending(next);
    document.documentElement.dataset.langFading = "";
    timer.current = window.setTimeout(() => {
      memoryLocale = next;
      try {
        window.localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // La préférence reste valable pour la session.
      }
      listeners.forEach((listener) => listener());
      setPending(null);
      delete document.documentElement.dataset.langFading;
    }, FADE_MS);
  }, []);

  const selected = pending ?? locale;

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const value = useMemo(
    () => ({ locale, selected, setLocale, t: DICTIONARIES[locale] }),
    [locale, selected, setLocale],
  );

  return <I18nContext value={value}>{children}</I18nContext>;
}

export function useI18n(): I18nValue {
  const context = useContext(I18nContext);
  if (!context) throw new Error("useI18n doit être utilisé dans <I18nProvider>.");
  return context;
}