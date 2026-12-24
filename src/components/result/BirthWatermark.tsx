interface BirthWatermarkProps {
  city: string;
  date: string;
  time: string | null;
}

/** `VILLE • DATE • HEURE`, vertical à droite. L'information est répétée dans la page. */
export function BirthWatermark({ city, date, time }: BirthWatermarkProps) {
  const [year, month, day] = date.split("-");
  const text = [city, `${day}.${month}.${year.slice(2)}`, time].filter(Boolean).join(" • ");

  return (
    <p
      aria-hidden="true"
      className="pointer-events-none fixed top-1/2 right-1.5 max-h-[80dvh] -translate-y-1/2 overflow-hidden text-xs tracking-[0.25em] whitespace-nowrap uppercase opacity-30 [writing-mode:vertical-rl]"
    >
      {text}
    </p>
  );
}