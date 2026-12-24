"use client";

import { useEffect } from "react";
import { useI18n } from "@/lib/i18n/context";

export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  const { t } = useI18n();

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="neutral-backdrop flex min-h-dvh flex-col items-center justify-center gap-6 p-6 text-center">
      <h1 className="font-serif text-3xl">{t.fallback.crash}</h1>
      <button
        type="button"
        onClick={() => retry()}
        className="min-h-12 cursor-pointer rounded-full bg-(--theme-action) px-8 text-(--theme-action-text)"
      >
        {t.fallback.retry}
      </button>
    </main>
  );
}