"use client";

import { CalendarDays, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { formatDate } from "@/lib/date/calendar";
import { useI18n } from "@/lib/i18n/context";
import { latestBirthDate, MIN_BIRTH_DATE, type BirthDateError } from "@/lib/utils";
import { Calendar } from "./Calendar";

interface DateStepProps {
  value: string;
  error: BirthDateError | null;
  focusOnMount: boolean;
  onChange: (value: string) => void;
  onSubmit: () => void;
}

export function DateStep({ value, error, focusOnMount, onChange, onSubmit }: DateStepProps) {
  const { t, locale } = useI18n();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (focusOnMount) triggerRef.current?.focus();
  }, [focusOnMount]);

  const close = () => dialogRef.current?.close();

  return (
    <form
      noValidate
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
    >
      <h1 id="date-title" className="font-serif text-3xl">
        {t.date.title}
      </h1>
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="dialog"
        aria-labelledby="date-title date-value"
        aria-describedby={error ? "birth-date-error" : undefined}
        onClick={() => {
          // Ouvrir avant de monter le calendrier, pour qu'il prenne le focus.
          dialogRef.current?.showModal();
          setOpen(true);
        }}
        className="field flex cursor-pointer items-center justify-between gap-3 text-left"
      >
        <span id="date-value">
          {value ? formatDate(value, locale, { dateStyle: "long" }) : t.date.choose}
        </span>
        <CalendarDays aria-hidden="true" className="size-5 shrink-0 text-(--accent-warm)" />
      </button>

      <dialog
        ref={dialogRef}
        aria-label={t.calendar.title}
        onClose={() => setOpen(false)}
        // Un clic sur le fond assombri ferme la feuille.
        onClick={(event) => event.target === event.currentTarget && close()}
        className="fixed inset-x-0 top-auto bottom-0 m-0 mx-auto max-h-[92dvh] w-full max-w-md rounded-t-3xl bg-(--theme-from) text-(--theme-text) shadow-2xl backdrop:bg-[#0B2A3D]/45"
      >
        {open ? (
          <div className="flex flex-col gap-2 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
            <div className="flex items-center justify-between gap-2 px-1">
              <p className="text-xs">{t.date.note}</p>
              <button
                type="button"
                onClick={close}
                aria-label={t.calendar.close}
                className="flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-full"
              >
                <X aria-hidden="true" className="size-5" />
              </button>
            </div>
            <Calendar
              value={value}
              min={MIN_BIRTH_DATE}
              max={latestBirthDate()}
              onSelect={(date) => {
                onChange(date);
                close();
              }}
            />
          </div>
        ) : null}
      </dialog>

      {error ? (
        <p id="birth-date-error" role="alert" className="text-sm font-medium">
          {t.date.errors[error]}
        </p>
      ) : null}
      <Button type="submit">{t.actions.continue}</Button>
    </form>
  );
}