"use client";

import { useReducedMotion } from "framer-motion";
import { useRef } from "react";
import { useGlobe, type GlobeTarget } from "@/hooks/useGlobe";
import { cn } from "@/lib/utils";

/** Anneau incliné façon astrolabe, coupé en deux pour passer derrière puis devant. */
function OrbitRing({ half, hidden }: { half: "back" | "front"; hidden: boolean }) {
  return (
    <svg
      viewBox="0 0 100 100"
      className={cn(
        "pointer-events-none absolute inset-0 size-full overflow-visible transition-opacity duration-700",
        hidden && "opacity-0",
      )}
    >
      <g transform="rotate(-18 50 50)" fill="none" stroke="var(--accent-warm)">
        <path
          d={half === "back" ? "M1 50 A49 13 0 0 1 99 50" : "M99 50 A49 13 0 0 1 1 50"}
          strokeWidth="0.35"
          opacity={half === "back" ? 0.45 : 0.9}
        />
        {half === "front" ? <circle cx="79" cy="60.5" r="1.1" fill="var(--accent-warm)" /> : null}
      </g>
    </svg>
  );
}

/** Décoratif : la ville choisie est aussi écrite en toutes lettres. */
export function GlobeScene({ target }: { target: GlobeTarget | null }) {
  const sphereRef = useRef<HTMLCanvasElement>(null);
  const overlayRef = useRef<HTMLCanvasElement>(null);
  const reducedMotion = useReducedMotion() ?? false;
  useGlobe(sphereRef, overlayRef, target, reducedMotion);
  const zoomed = target !== null;

  return (
    <div aria-hidden="true" className="relative size-full">
      <div className="globe-backlight absolute inset-0" />
      {/* Ombre au sol : effet de lévitation. */}
      <div className="absolute inset-x-[22%] -bottom-[1%] h-[5%] rounded-[50%] bg-[#0B2A3D]/25 blur-lg" />
      <OrbitRing half="back" hidden={zoomed} />
      <canvas ref={sphereRef} className="relative size-full" />
      <canvas ref={overlayRef} className="pointer-events-none absolute inset-0 size-full" />
      <OrbitRing half="front" hidden={zoomed} />
      {target ? (
        <div key={`${target.latitude},${target.longitude}`} className="pointer-events-none absolute inset-0">
          <span className="globe-radar absolute top-1/2 left-1/2 size-20 -translate-1/2 rounded-full" />
          <span className="globe-marker absolute top-1/2 left-1/2 size-3 -translate-1/2 rounded-full" />
        </div>
      ) : null}
    </div>
  );
}