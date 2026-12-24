import type { ArchetypeId } from "@/lib/narrative/archetypes";

const C = 200;

const TOTEM_PALETTE: Record<ArchetypeId, { primary: string; accent: string; soft: string }> = {
  sunny: {
    primary: "#0B2A3D",
    accent: "#E59A3D",
    soft: "#F7C873",
  },
  partlyCloudy: {
    primary: "#0B2A3D",
    accent: "#1E7EA0",
    soft: "#E59A3D",
  },
  overcast: {
    primary: "#1C2730",
    accent: "#4F6272",
    soft: "#94A5B3",
  },
  rain: {
    primary: "#0B2A3D",
    accent: "#1E7EA0",
    soft: "#4DB6D6",
  },
  storm: {
    primary: "#0B2A3D",
    accent: "#4DB6D6",
    soft: "#E59A3D",
  },
  snow: {
    primary: "#0B2A3D",
    accent: "#1E7EA0",
    soft: "#A9E4F7",
  },
  clearNight: {
    primary: "#0B2A3D",
    accent: "#1E7EA0",
    soft: "#4DB6D6",
  },
  neutral: {
    primary: "#0B2A3D",
    accent: "#1E7EA0",
    soft: "#A9E4F7",
  },
};

function Sparkle({ x, y, r, stroke, fill = "none" }: { x: number; y: number; r: number; stroke: string; fill?: string }) {
  const k = r * 0.24;
  return (
    <path
      d={`M${x} ${y - r} Q${x + k} ${y - k} ${x + r} ${y} Q${x + k} ${y + k} ${x} ${y + r} Q${x - k} ${y + k} ${x - r} ${y} Q${x - k} ${y - k} ${x} ${y - r} Z`}
      stroke={stroke}
      strokeWidth="1.8"
      fill={fill}
    />
  );
}

/** L'emblème central complet — chaque météo a sa vraie silhouette fine-line. */
function TotemGlyph({ kind, southern }: { kind: ArchetypeId; southern: boolean }) {
  const p = TOTEM_PALETTE[kind] ?? TOTEM_PALETTE.neutral;

  switch (kind) {
    case "sunny":
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Cercle extérieur fin */}
          <circle cx={C} cy={C} r="108" stroke={p.accent} strokeWidth="1.8" />
          {/* 4 grands rayons cardinaux style boussole */}
          {[0, 90, 180, 270].map((a) => (
            <path
              key={`card-${a}`}
              d={`M${C} ${C - 138} L${C + 9} ${C - 60} L${C} ${C - 52} L${C - 9} ${C - 60} Z`}
              stroke={p.accent}
              strokeWidth="2"
              fill={p.accent}
              fillOpacity="0.1"
              transform={`rotate(${a} ${C} ${C})`}
            />
          ))}
          {/* 8 rayons ondulés */}
          {[30, 60, 120, 150, 210, 240, 300, 330].map((a) => (
            <path
              key={`wave-${a}`}
              d={`M${C} ${C - 58} Q${C + 8} ${C - 78} ${C - 3} ${C - 92} Q${C - 9} ${C - 104} ${C} ${C - 116}`}
              stroke={p.accent}
              strokeWidth="1.7"
              transform={`rotate(${a} ${C} ${C})`}
            />
          ))}
          {/* Repères fins */}
          {[15, 45, 75, 105, 135, 165, 195, 225, 255, 285, 315, 345].map((a) => (
            <line
              key={`tick-${a}`}
              x1={C}
              x2={C}
              y1={C - 118}
              y2={C - 128}
              stroke={p.primary}
              strokeWidth="1.5"
              opacity="0.6"
              transform={`rotate(${a} ${C} ${C})`}
            />
          ))}
          {/* Cœur solaire concentrique (remplace le vieux disque plein) */}
          <circle cx={C} cy={C} r="54" stroke={p.primary} strokeWidth="2.2" />
          <circle cx={C} cy={C} r="44" stroke={p.accent} strokeWidth="1.5" />
          <circle cx={C} cy={C} r="32" stroke={p.accent} strokeWidth="1.2" opacity="0.7" />
        </g>
      );

    case "storm":
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Double anneau orbital pointillé avec petits cercles */}
          <circle cx={C} cy={C} r="132" stroke={p.primary} strokeWidth="1.8" strokeDasharray="6 6" />
          <circle cx={C} cy={C} r="108" stroke={p.accent} strokeWidth="1.8" strokeDasharray="10 6" />
          {[0, 90, 180, 270].map((a) => (
            <g key={a} transform={`rotate(${a} ${C} ${C})`}>
              <circle cx={C + 108} cy={C} r="4.5" fill="white" stroke={p.soft} strokeWidth="2" />
              <path
                d={`M${C + 132} ${C - 7} L${C + 139} ${C} L${C + 132} ${C + 7} L${C + 125} ${C} Z`}
                fill="white"
                stroke={p.accent}
                strokeWidth="1.8"
              />
            </g>
          ))}
          {/* Prisme 3D / diamant facetté */}
          <polygon
            points={`${C},${C - 124} ${C + 78},${C} ${C},${C + 124} ${C - 78},${C}`}
            stroke={p.primary}
            strokeWidth="2.2"
          />
          <path d={`M${C} ${C - 124} L${C - 32} ${C + 2} L${C} ${C + 124}`} stroke={p.primary} strokeWidth="1.6" />
          <path d={`M${C} ${C - 124} L${C + 32} ${C + 2} L${C} ${C + 124}`} stroke={p.primary} strokeWidth="1.6" />
          <path d={`M${C - 78} ${C} L${C - 32} ${C + 18} L${C + 32} ${C + 18} L${C + 78} ${C}`} stroke={p.primary} strokeWidth="1.5" />
          {/* Éclair central en pièce maîtresse */}
          <path
            d={`M${C + 18} ${C - 92} L${C - 26} ${C - 2} L${C + 6} ${C - 2} L${C - 24} ${C + 92} L${C + 28} ${C - 12} L${C - 4} ${C - 12} Z`}
            stroke={p.primary}
            strokeWidth="2.2"
            fill={p.soft}
            fillOpacity="0.22"
          />
        </g>
      );

    case "clearNight":
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Cercle extérieur fin + cercle intérieur pointillé */}
          <circle cx={C} cy={C} r="128" stroke={p.accent} strokeWidth="1.8" strokeDasharray="340 40" />
          <circle cx={C} cy={C} r="102" stroke={p.soft} strokeWidth="2.2" strokeDasharray="1 10" />
          {/* Croissant de lune incliné à 30° */}
          <g transform={southern ? `translate(400 0) scale(-1 1)` : undefined}>
            <path
              d={`M${C + 36} ${C - 68} A74 74 0 1 0 ${C + 58} ${C + 50} A58 58 0 1 1 ${C + 36} ${C - 68} Z`}
              stroke={p.primary}
              strokeWidth="2.4"
              fill={p.soft}
              fillOpacity="0.08"
            />
          </g>
          {/* Étoiles à 4 branches */}
          <Sparkle x={C + 28} y={C - 10} r={14} stroke={p.primary} />
          <Sparkle x={C + 92} y={C - 94} r={16} stroke={p.accent} />
          <Sparkle x={C + 114} y={C - 58} r={9} stroke={p.accent} />
          <Sparkle x={C - 96} y={C + 88} r={12} stroke={p.accent} />
        </g>
      );

    case "snow":
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <circle cx={C} cy={C} r="124" stroke={p.soft} strokeWidth="1.5" strokeDasharray="3 9" />
          {/* Hexagone central fin */}
          <polygon
            points={[0, 60, 120, 180, 240, 300]
              .map((a) => {
                const rad = ((a - 90) * Math.PI) / 180;
                return `${C + 56 * Math.cos(rad)},${C + 56 * Math.sin(rad)}`;
              })
              .join(" ")}
            stroke={p.accent}
            strokeWidth="1.8"
          />
          {/* 6 branches de cristal symétriques */}
          {[0, 60, 120, 180, 240, 300].map((a) => (
            <g key={a} transform={`rotate(${a} ${C} ${C})`}>
              <line x1={C} x2={C} y1={C - 16} y2={C - 122} stroke={p.primary} strokeWidth="2" />
              <path d={`M${C - 18} ${C - 96} L${C} ${C - 78} L${C + 18} ${C - 96}`} stroke={p.accent} strokeWidth="1.8" />
              <path d={`M${C - 10} ${C - 110} L${C} ${C - 100} L${C + 10} ${C - 110}`} stroke={p.accent} strokeWidth="1.4" />
              <circle cx={C} cy={C - 126} r="3.5" fill={p.soft} stroke={p.primary} strokeWidth="1.4" />
            </g>
          ))}
          <circle cx={C} cy={C} r="16" stroke={p.primary} strokeWidth="2" fill="white" />
        </g>
      );

    case "rain":
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <circle cx={C} cy={C} r="126" stroke={p.soft} strokeWidth="1.4" strokeDasharray="8 8" opacity="0.6" />
          {/* Nuage / coupole géométrique en haut */}
          <path
            d={`M${C - 92} ${C - 12} A92 92 0 0 1 ${C + 92} ${C - 12}`}
            stroke={p.primary}
            strokeWidth="2.2"
          />
          <path
            d={`M${C - 72} ${C - 12} A72 72 0 0 1 ${C + 72} ${C - 12}`}
            stroke={p.accent}
            strokeWidth="1.4"
            opacity="0.7"
          />
          <line x1={C - 104} x2={C + 104} y1={C - 12} y2={C - 12} stroke={p.primary} strokeWidth="1.8" />
          {/* Fines lignes de pluie terminées par des gouttes */}
          {[-60, -30, 0, 30, 60].map((dx, i) => {
            const yEnd = C + [62, 94, 114, 88, 56][i];
            return (
              <g key={dx}>
                <line x1={C + dx} x2={C + dx} y1={C + 6} y2={yEnd} stroke={i % 2 === 0 ? p.primary : p.accent} strokeWidth="1.8" />
                <circle cx={C + dx} cy={yEnd + 6} r="3.5" fill={p.soft} stroke={p.primary} strokeWidth="1.5" />
              </g>
            );
          })}
        </g>
      );

    case "partlyCloudy":
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <circle cx={C} cy={C} r="126" stroke={p.accent} strokeWidth="1.4" strokeDasharray="24 12" opacity="0.55" />
          {/* Soleil fin en haut à droite */}
          <circle cx={C + 34} cy={C - 34} r="44" stroke={p.soft} strokeWidth="2.2" fill={p.soft} fillOpacity="0.12" />
          {[0, 45, 90, 135, 315].map((a) => (
            <line
              key={a}
              x1={C + 34}
              x2={C + 34}
              y1={C - 88}
              y2={C - 104}
              stroke={p.soft}
              strokeWidth="1.8"
              transform={`rotate(${a} ${C + 34} ${C - 34})`}
            />
          ))}
          {/* Deux lignes de nuage épurées au premier plan */}
          <path
            d={`M${C - 108} ${C + 28} C${C - 88} ${C - 14} ${C - 26} ${C - 18} ${C - 8} ${C + 12} C${C + 22} ${C - 8} ${C + 78} ${C - 2} ${C + 92} ${C + 28} Z`}
            fill="white"
            fillOpacity="0.65"
            stroke={p.primary}
            strokeWidth="2.2"
          />
          <line x1={C - 80} x2={C + 68} y1={C + 54} y2={C + 54} stroke={p.accent} strokeWidth="1.5" opacity="0.7" />
          <line x1={C - 48} x2={C + 36} y1={C + 72} y2={C + 72} stroke={p.accent} strokeWidth="1.2" opacity="0.5" />
        </g>
      );

    case "overcast":
    default:
      return (
        <g fill="none" strokeLinecap="round">
          <circle cx={C} cy={C} r="122" stroke={p.accent} strokeWidth="1.6" strokeDasharray="60 16 12 16" />
          <circle cx={C} cy={C} r="94" stroke={p.soft} strokeWidth="1.2" opacity="0.7" />
          {/* Lignes d'horizon brumeuses */}
          {[-42, -14, 14, 42, 68].map((dy, i) => {
            const half = [58, 92, 108, 86, 48][i];
            return (
              <line
                key={dy}
                x1={C - half}
                x2={C + half}
                y1={C + dy}
                y2={C + dy}
                stroke={i % 2 === 0 ? p.primary : p.accent}
                strokeWidth={i === 2 ? "2.4" : "1.8"}
                opacity={0.95 - i * 0.12}
              />
            );
          })}
        </g>
      );
  }
}

const minutes = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3));

export function sunAngle(
  time: string | null,
  sunrise: string | null,
  sunset: string | null,
): number | null {
  if (!time || !sunrise || !sunset) return null;
  const day = 1440;
  const length = (minutes(sunset) - minutes(sunrise) + day) % day;
  const since = (minutes(time) - minutes(sunrise) + day) % day;
  return since <= length ? 180 + (since / length) * 180 : ((since - length) / (day - length)) * 180;
}

interface CelestialTotemProps {
  kind: ArchetypeId;
  moonPhase: number;
  southern: boolean;
  angle: number | null;
  size: number;
}

/** Totem en SVG pur : chaque météo affiche son emblème géométrique fine-line unique. */
export function CelestialTotem({ kind, southern, angle, size }: CelestialTotemProps) {
  const sun =
    angle === null
      ? null
      : {
          x: C + 168 * Math.cos((angle * Math.PI) / 180),
          y: C + 168 * Math.sin((angle * Math.PI) / 180),
        };

  return (
    <svg aria-hidden="true" viewBox="0 0 400 400" width={size} height={size}>
      {/* Orbite solaire très discrète autour du totem (uniquement si l'heure est connue) */}
      {angle !== null && (
        <g fill="none" stroke="currentColor" opacity="0.28">
          <path d={`M32 ${C} A168 168 0 0 1 368 ${C}`} strokeWidth="1" />
          <path d={`M368 ${C} A168 168 0 0 1 32 ${C}`} strokeWidth="0.9" strokeDasharray="3 7" />
        </g>
      )}

      {/* Emblème central Fine-Line / Horlogerie */}
      <TotemGlyph kind={kind} southern={southern} />

      {/* Position du soleil sur son orbite */}
      {sun && (
        <g>
          <circle cx={sun.x} cy={sun.y} r="13" fill="#E59A3D" opacity="0.22" />
          <circle cx={sun.x} cy={sun.y} r="5.5" fill="#E59A3D" />
          <circle cx={sun.x} cy={sun.y} r="2" fill="#FFF7DF" />
        </g>
      )}
    </svg>
  );
}
