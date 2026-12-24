"use client";

import Link from "next/link";
import { useI18n } from "@/lib/i18n/context";

export default function NotFound() {
  const { t } = useI18n();

  return (
    <main className="neutral-backdrop flex min-h-dvh flex-col items-center justify-center gap-6 p-6 text-center">
      <h1 className="font-serif text-3xl">{t.fallback.notFound}</h1>
      <Link
        href="/"
        className="inline-flex min-h-12 items-center rounded-full bg-(--theme-action) px-8 text-(--theme-action-text)"
      >
        {t.fallback.home}
      </Link>
    </main>
  );
}