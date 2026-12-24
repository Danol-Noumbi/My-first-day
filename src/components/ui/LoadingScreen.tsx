"use client";

import { LoaderCircle } from "lucide-react";
import { useI18n } from "@/lib/i18n/context";

export function LoadingScreen() {
  const { t } = useI18n();
  return (
    <div role="status" className="flex min-h-dvh flex-col items-center justify-center gap-4 p-6 text-center">
      <LoaderCircle aria-hidden="true" className="size-8 animate-spin motion-reduce:animate-none" />
      <p className="font-serif text-2xl italic">{t.loading}</p>
    </div>
  );
}