import { useState } from "react";
import { validateBirthDate, type BirthDateError } from "@/lib/utils";
import type { BirthInput, Place } from "@/types/birth";

export type BirthStep = "date" | "place" | "time";
export const BIRTH_STEPS: readonly BirthStep[] = ["date", "place", "time"];

export function useBirthForm(onComplete: (birth: BirthInput) => void) {
  const [step, setStep] = useState<BirthStep>("date");
  const [date, setDate] = useState("");
  const [dateError, setDateError] = useState<BirthDateError | null>(null);
  const [place, setPlace] = useState<Place | null>(null);
  const [time, setTime] = useState("");
  const [hasNavigated, setHasNavigated] = useState(false);

  const goTo = (next: BirthStep) => {
    setHasNavigated(true);
    setStep(next);
  };

  return {
    step,
    date,
    dateError,
    place,
    time,
    /** Faux au premier affichage : on ne vole pas le focus à l'ouverture. */
    hasNavigated,
    setPlace,
    setTime,
    setDate(value: string) {
      setDate(value);
      setDateError(null);
    },
    submitDate() {
      const error = validateBirthDate(date);
      setDateError(error);
      if (!error) goTo("place");
    },
    submitPlace() {
      if (place) goTo("time");
    },
    /** `null` = étape passée. */
    complete(value: string | null) {
      if (place) onComplete({ date, place, time: value });
    },
    back() {
      goTo(step === "time" ? "place" : "date");
    },
  };
}