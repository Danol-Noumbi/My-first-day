"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import dynamic from "next/dynamic";
import { useEffect, useEffectEvent, useState } from "react";
import { GlassCard } from "@/components/ui/GlassCard";
import { BIRTH_STEPS, useBirthForm } from "@/hooks/useBirthForm";
import { formatDate } from "@/lib/date/calendar";
import { useI18n } from "@/lib/i18n/context";
import { cn } from "@/lib/utils";
import type { BirthInput } from "@/types/birth";
import { DateStep } from "./DateStep";
import { LocationStep } from "./LocationStep";
import { TimeStep } from "./TimeStep";

const GlobeScene = dynamic(() => import("./GlobeScene").then((m) => m.GlobeScene), {
  ssr: false,
});

/** Durée pendant laquelle l'heure pulse sur le globe avant la transition. */
const LAUNCH_MS = 1400;

export function BirthForm({ onComplete }: { onComplete: (birth: BirthInput) => void }) {
  const { t, locale } = useI18n();
  const reducedMotion = useReducedMotion();
  const form = useBirthForm(onComplete);
  const offset = reducedMotion ? 0 : 24;
  const [launching, setLaunching] = useState<string | null>(null);
  const stepIndex = BIRTH_STEPS.indexOf(form.step);

  const finishLaunch = useEffectEvent((time: string) => form.complete(time));

  useEffect(() => {
    if (!launching) return;
    const timer = setTimeout(() => finishLaunch(launching), LAUNCH_MS);
    return () => clearTimeout(timer);
  }, [launching]);

  const complete = (time: string | null) => {
    if (time && !reducedMotion) setLaunching(time);
    else form.complete(time);
  };

  return (
    <div className="flex flex-col items-center gap-4">
      {form.step !== "date" && form.date ? (
        <p className="i18n-fade -mb-3 text-sm font-medium">
          {formatDate(form.date, locale, { dateStyle: "long" })}
        </p>
      ) : null}
      {/* Déborde de la marge de la page pour un globe plus grand. */}
      <div className="relative aspect-square w-[min(100vw,54svh,30rem)] shrink-0">
        <GlobeScene target={form.place} />

        {form.step === "time" && form.time ? (
          <motion.p
            key={launching ? "launch" : "typing"}
            animate={launching ? { scale: [1, 1.18, 1, 1.18, 1] } : { scale: 1 }}
            transition={{ duration: LAUNCH_MS / 1000 }}
            className="pointer-events-none absolute inset-x-0 top-[68%] text-center font-serif text-6xl text-white tabular-nums [text-shadow:0_2px_16px_rgba(3,18,34,0.9)]"
          >
            {form.time}
          </motion.p>
        ) : null}
      </div>

      <GlassCard className="i18n-fade w-full rounded-3xl p-5">
        {/* Progression en trois segments. */}
        <div aria-hidden="true" className="mb-2 flex gap-1.5">
          {BIRTH_STEPS.map((step, index) => (
            <span
              key={step}
              className={cn(
                "h-1.5 flex-1 rounded-full",
                index === stepIndex
                  ? "bg-(--accent-warm)"
                  : index < stepIndex
                    ? "bg-(--theme-action)"
                    : "bg-(--theme-action)/15",
              )}
            />
          ))}
        </div>
        <p className="mb-2 text-xs tabular-nums">
          {t.form.step} {stepIndex + 1} / {BIRTH_STEPS.length}
        </p>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={form.step}
            initial={{ opacity: 0, x: offset }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -offset }}
            transition={{ duration: 0.25 }}
          >
            {form.step === "date" ? (
              <DateStep
                value={form.date}
                error={form.dateError}
                focusOnMount={form.hasNavigated}
                onChange={form.setDate}
                onSubmit={form.submitDate}
              />
            ) : form.step === "place" ? (
              <LocationStep
                value={form.place}
                focusOnMount={form.hasNavigated}
                onSelect={form.setPlace}
                onSubmit={form.submitPlace}
                onBack={form.back}
              />
            ) : (
              <TimeStep
                value={form.time}
                focusOnMount={form.hasNavigated}
                onChange={form.setTime}
                busy={launching !== null}
                onComplete={complete}
                onBack={form.back}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </GlassCard>
    </div>
  );
}