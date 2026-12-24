import { useEffect, useRef, type RefObject } from "react";
import { drawOverlay, loadMapData, type MapData } from "@/lib/globe/map-overlay";
import { toRadians, type View } from "@/lib/globe/projection";
import { createSphereRenderer } from "@/lib/globe/renderer";

export interface GlobeTarget {
  name: string;
  latitude: number;
  longitude: number;
}

/**
 * Échelle d'agrandissement sur la ville choisie.
 * 7 montre environ 800 km autour d'elle ; augmenter pour serrer davantage.
 */
export const GLOBE_ZOOM = 7;

export function useGlobe(
  sphereRef: RefObject<HTMLCanvasElement | null>,
  overlayRef: RefObject<HTMLCanvasElement | null>,
  target: GlobeTarget | null,
  reducedMotion: boolean,
) {
  const targetRef = useRef(target);

  useEffect(() => {
    targetRef.current = target;
  }, [target]);

  useEffect(() => {
    const sphere = sphereRef.current;
    const overlay = overlayRef.current;
    if (!sphere || !overlay) return;

    const view: View = { lat: 0.25, lon: 0.15, zoom: 1 };
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    const font = getComputedStyle(document.body).fontFamily;
    let size = Math.round(sphere.clientWidth * pixelRatio);
    let data: MapData | null = null;
    let loading = false;
    let dirty = true;
    let drawnTarget: GlobeTarget | null = null;
    let frame = 0;
    let previous = performance.now();

    const redraw = () => {
      dirty = true;
    };
    const renderer = createSphereRenderer(sphere, "/geo/earth.jpg", redraw);
    const observer = new ResizeObserver(() => {
      size = Math.round(sphere.clientWidth * pixelRatio);
      dirty = true;
    });
    observer.observe(sphere);

    const render = (now: number) => {
      const delta = Math.min((now - previous) / 1000, 0.05);
      previous = now;
      const goal = targetRef.current;
      let moving = false;

      if (goal && !data && !loading) {
        loading = true;
        loadMapData()
          .then((loaded) => {
            data = loaded;
            dirty = true;
          })
          // Sans ces fichiers, le globe reste utilisable, sans traits ni noms.
          .catch(() => {});
      }

      if (goal) {
        // Chemin le plus court autour de l'axe.
        const raw = toRadians(goal.longitude) - view.lon;
        const dLon = Math.atan2(Math.sin(raw), Math.cos(raw));
        const dLat = toRadians(goal.latitude) - view.lat;
        const distance = Math.hypot(dLon, dLat);
        // On se rapproche une fois la ville presque en face ; sinon on recule d'abord.
        const zoomGoal = distance < 0.12 ? GLOBE_ZOOM : 1;
        const turn = reducedMotion ? 1 : 1 - Math.exp(-delta * 3.5);
        const near = reducedMotion ? 1 : 1 - Math.exp(-delta * 2.5);
        view.lon += dLon * turn;
        view.lat += dLat * turn;
        view.zoom = reducedMotion ? GLOBE_ZOOM : view.zoom * (zoomGoal / view.zoom) ** near;
        moving = distance > 0.0001 || Math.abs(view.zoom - zoomGoal) > 0.002;
      } else {
        if (!reducedMotion) view.lon += delta * 0.15;
        view.lat += (0.25 - view.lat) * Math.min(delta * 3, 1);
        view.zoom += (1 - view.zoom) * (reducedMotion ? 1 : Math.min(delta * 3, 1));
        moving = !reducedMotion;
      }

      if (moving || dirty || goal !== drawnTarget) {
        renderer?.draw(view, size);
        drawOverlay(overlay, view, size, pixelRatio, data, goal?.name ?? null, font);
        drawnTarget = goal;
        dirty = false;
      }
      frame = requestAnimationFrame(render);
    };
    frame = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      renderer?.destroy();
    };
  }, [sphereRef, overlayRef, reducedMotion]);
}