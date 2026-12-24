"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { useI18n } from "@/lib/i18n/context";

interface TimeStepProps {
  value: string;
  focusOnMount: boolean;
  /** Transition en cours : les commandes sont figées. */
  busy: boolean;
  onChange: (value: string) => void;
  onComplete: (time: string | null) => void;
  onBack: () => void;
}

export function TimeStep({
  value,
  focusOnMount,
  busy,
  onChange,
  onComplete,
  onBack,
}: TimeStepProps) {
  const { t } = useI18n();
  const inputRef = useRef<HTMLInputElement>(null);
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    if (focusOnMount) inputRef.current?.focus();
  }, [focusOnMount]);

  return (
    <form
      noValidate
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        if (value) onComplete(value);
        else setMissing(true);
      }}
    >
      <fieldset disabled={busy} className="flex min-w-0 flex-col gap-4">
        <h1 className="font-serif text-3xl">
          <label htmlFor="birth-time">{t.time.title}</label>
        </h1>
        <p id="birth-time-hint" className="text-sm">
          {t.time.hint}
        </p>
        <input
          ref={inputRef}
          id="birth-time"
          type="time"
          value={value}
          aria-invalid={missing}
          aria-describedby={missing ? "birth-time-hint birth-time-error" : "birth-time-hint"}
          onChange={(event) => {
            setMissing(false);
            onChange(event.target.value);
          }}
          className="field tabular-nums"
        />
        {missing ? (
          <p id="birth-time-error" role="alert" className="text-sm font-medium">
            {t.time.required}
          </p>
        ) : null}
        <div className="flex gap-3">
          <Button variant="glass" onClick={onBack}>
            {t.actions.back}
          </Button>
          <Button type="submit" variant="warm" className="flex-1">
            {t.actions.continue}
          </Button>
        </div>
        <Button variant="glass" onClick={() => onComplete(null)}>
          {t.actions.skip}
        </Button>
      </fieldset>
    </form>
  );
}