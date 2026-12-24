"use client";

import { useState } from "react";
import { BirthForm } from "@/components/onboarding/BirthForm";
import { WeatherExperience } from "@/components/result/WeatherExperience";
import { AppHeader } from "@/components/ui/AppHeader";
import { useI18n } from "@/lib/i18n/context";
import type { BirthInput } from "@/types/birth";

export default function Home() {
  const { t } = useI18n();
  const [birth, setBirth] = useState<BirthInput | null>(null);

  if (birth) return <WeatherExperience birth={birth} onReset={() => setBirth(null)} />;

  return (
    <main className="neutral-backdrop grain flex min-h-dvh flex-col overflow-x-clip p-4">
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col gap-4">
        <AppHeader />
        <BirthForm onComplete={setBirth} />
        <p className="i18n-fade mt-auto pt-4 text-center text-xs">{t.attribution}</p>
      </div>
    </main>
  );
}