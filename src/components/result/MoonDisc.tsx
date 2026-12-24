/** Disque lunaire : partie éclairée calculée, inversée dans l'hémisphère sud. */
export function MoonDisc({
  phase,
  southern,
  size,
}: {
  phase: number;
  southern: boolean;
  size: number;
}) {
  const waxing = phase <= 0.5;
  const radius = Math.abs(Math.cos(phase * 2 * Math.PI)) * 10;
  const gibbous = phase > 0.25 && phase < 0.75;
  // Bord extérieur éclairé, puis terminateur elliptique.
  const path = `M12 2 A10 10 0 0 ${waxing ? 1 : 0} 12 22 A${radius} 10 0 0 ${waxing === gibbous ? 1 : 0} 12 2`;

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      style={{ transform: southern ? "scaleX(-1)" : undefined }}
    >
      <circle cx="12" cy="12" r="10" fill="var(--moon-dark)" />
      <path d={path} fill="var(--moon-lit)" />
    </svg>
  );
}