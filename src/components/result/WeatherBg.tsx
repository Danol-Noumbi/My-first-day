"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import type { CSSProperties } from "react";
import type { WeatherTheme } from "@/lib/theme/weather-theme";
import { cn } from "@/lib/utils";
import { MoonDisc } from "./MoonDisc";

/** Positions fixes (pas de hasard) : même rendu à l'écran et sur la Birth Card. */
const particles = (count: number) =>
  Array.from({ length: count }, (_, i) => ({
    left: (i * 37 + 11) % 100,
    top: (i * 61 + 7) % 100,
    delay: -((i * 13) % 80) / 10,
    size: 0.6 + ((i * 7) % 10) / 12,
  }));

const CLOUD =
  "M46 92C20 92 4 80 4 64c0-15 13-26 30-26 3-20 22-34 45-34 21 0 38 11 44 27 4-2 9-3 14-3 18 0 32 12 33 28 16 1 26 9 26 19 0 10-10 17-26 17Z";

/** [gauche %, haut en px, largeur en px, opacité] */
const CLOUDS = [
  [66, 148, 150, 0.95],
  [-24, 405, 170, 0.75],
  [64, 525, 200, 0.6],
  [-10, 645, 200, 0.5],
] as const;

interface WeatherBgProps {
  theme: WeatherTheme;
  moonPhase: number;
  southern: boolean;
  /** 1 à l'écran, 3 sur la carte 1080 px. */
  scale?: number;
  animated?: boolean;
  /** Hauteur de l'astre, en px avant mise à l'échelle. */
  bodyTop?: number;
}

export function WeatherBg({
  theme,
  moonPhase,
  southern,
  scale = 1,
  animated = true,
  bodyTop = 140,
}: WeatherBgProps) {
  const { effect, celestial, isDay, topBand } = theme;
  // Sans mouvement, la pluie et la neige sont réparties au lieu de partir du haut.
  const moving = !useReducedMotion() && animated;
  // L'astre reste fixe : il s'estompe au défilement pour laisser le texte lisible.
  const { scrollY } = useScroll();
  const fade = useTransform(scrollY, [20, 140], [1, 0.12]);
  const move = (name: string) => (moving ? name : undefined);
  const px = (value: number) => value * scale;
  const rainy = effect === "rain" || effect === "lightning";
  const bodySize = 68;

  const body: CSSProperties = {
    position: "absolute",
    right: px(22),
    top: px(bodyTop),
    width: px(bodySize),
    height: px(bodySize),
    opacity: celestial?.strength,
  };

  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none inset-0 overflow-hidden",
        animated ? "fixed -z-10" : "absolute",
      )}
    >
      {topBand ? (
        <div
          className="absolute inset-x-0 top-0"
          style={{
            height: px(260),
            background: `linear-gradient(180deg, ${topBand} 30%, transparent)`,
          }}
        />
      ) : null}

      {/* Étoiles : nuits claires ou peu nuageuses. */}
      {!isDay && (effect === "clear" || effect === "clouds")
        ? particles(45).map((p, i) => (
            <span
              key={i}
              className={cn("absolute rounded-full bg-white", move("fx-twinkle"))}
              style={{
                left: `${p.left}%`,
                top: `${p.top}%`,
                width: px(2.5 * p.size),
                height: px(2.5 * p.size),
                animationDelay: `${p.delay}s`,
              }}
            />
          ))
        : null}

      <motion.div style={animated ? { opacity: fade } : undefined}>
        {celestial?.body === "sun" ? (
          <div style={body}>
            <div
              className={cn("size-full rounded-full", move("fx-breathe"))}
              style={{
                background: "radial-gradient(circle at 40% 38%, #FFF3B8, #FFD25A 55%, #FFB733)",
                boxShadow: `0 0 ${px(45)}px ${px(20)}px rgba(255, 214, 102, 0.55)`,
              }}
            />
          </div>
        ) : null}
        {celestial?.body === "moon" ? (
          <div style={body}>
            <div
              className="rounded-full"
              style={{ boxShadow: `0 0 ${px(40)}px ${px(12)}px rgba(200, 230, 255, 0.3)` }}
            >
              <MoonDisc phase={moonPhase} southern={southern} size={px(bodySize)} />
            </div>
          </div>
        ) : null}
      </motion.div>

      {effect === "clouds"
        ? CLOUDS.map(([left, top, width, opacity], i) => (
            <svg
              key={i}
              viewBox="0 0 200 96"
              className={cn("absolute", move("fx-drift"))}
              width={px(width)}
              height={px(width * 0.48)}
              style={{
                left: `${left}%`,
                top: px(top),
                opacity: isDay ? opacity : opacity * 0.22,
                animationDelay: `${-i * 7}s`,
              }}
            >
              <path d={CLOUD} fill="#FFFFFF" />
            </svg>
          ))
        : null}

      {effect === "mist"
        ? particles(7).map((p, i) => (
            <span
              key={i}
              className={cn("absolute", move("fx-drift"))}
              style={{
                left: `${p.left - 45}%`,
                top: `${8 + i * 13}%`,
                width: "110%",
                height: px(70),
                opacity: isDay ? 0.75 : 0.18,
                background:
                  "radial-gradient(closest-side, rgba(255,255,255,0.9), rgba(255,255,255,0))",
                animationDelay: `${p.delay * 3}s`,
              }}
            />
          ))
        : null}

      {rainy
        ? particles(70).map((p, i) => (
            <span
              key={i}
              className={cn("absolute", move("fx-drop"))}
              style={{
                left: `${(p.left * 1.15 + i * 0.7) % 115}%`,
                top: moving ? 0 : `${p.top}%`,
                width: px(1),
                height: px(30 * p.size),
                rotate: "14deg",
                background: "linear-gradient(transparent, rgba(230, 248, 255, 0.55))",
                animationDelay: `${p.delay / 4}s`,
                animationDuration: `${1.3 / p.size}s`,
              }}
            />
          ))
        : null}

      {effect === "lightning" && moving ? (
        <div className="fx-flash absolute inset-0 bg-[#E6F8FF] opacity-0" />
      ) : null}

      {effect === "snow"
        ? particles(40).map((p, i) => (
            <span
              key={i}
              className={cn("absolute rounded-full bg-white", move("fx-flake"))}
              style={{
                left: `${p.left}%`,
                top: moving ? 0 : `${p.top}%`,
                width: px(7 * p.size),
                height: px(7 * p.size),
                boxShadow: `0 0 ${px(4)}px rgba(30, 126, 160, 0.55)`,
                animationDelay: `${p.delay}s`,
                animationDuration: `${11 / p.size}s`,
              }}
            />
          ))
        : null}
    </div>
  );
}