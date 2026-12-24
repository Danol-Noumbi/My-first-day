import { LENS_RADIUS } from "./renderer";
import { project, type View } from "./projection";

/** [nom, latitude, longitude], triées de la plus peuplée à la moins peuplée. */
export type City = [string, number, number];
/** Trait aplati : [lon, lat, lon, lat, …]. */
export type Line = number[];

export interface MapData {
  borders: Line[];
  cities: City[];
}

let pending: Promise<MapData> | null = null;

/** Chargées une seule fois, au premier choix d'une ville. */
export function loadMapData(): Promise<MapData> {
  pending ??= Promise.all(
    ["/geo/borders.json", "/geo/cities.json"].map(async (url) => {
      const response = await fetch(url);
      if (!response.ok) throw new Error(`${url} ${response.status}`);
      return response.json();
    }),
  )
    .then(([borders, cities]) => ({ borders, cities }) as MapData)
    .catch((error) => {
      pending = null;
      throw error;
    });
  return pending;
}

const MAX_NEIGHBOURS = 7;

interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

const overlaps = (a: Box, b: Box) =>
  a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;

/** Frontières, côtes et noms des villes voisines, visibles en se rapprochant. */
export function drawOverlay(
  canvas: HTMLCanvasElement,
  view: View,
  size: number,
  pixelRatio: number,
  data: MapData | null,
  selected: string | null,
  font: string,
) {
  if (canvas.width !== size) canvas.width = canvas.height = size;
  const context = canvas.getContext("2d");
  if (!context) return;
  context.clearRect(0, 0, size, size);

  const opacity = Math.min(1, Math.max(0, (view.zoom - 2) / 3));
  if (!opacity) return;

  const centre = size / 2;
  const radius = centre * LENS_RADIUS;
  const place = (latitude: number, longitude: number) => {
    const point = project(latitude, longitude, view);
    return point && { x: centre + point.x * radius, y: centre - point.y * radius };
  };

  context.globalAlpha = opacity;
  context.save();
  context.beginPath();
  context.arc(centre, centre, radius * 0.985, 0, Math.PI * 2);
  context.clip();
  context.beginPath();
  for (const line of data?.borders ?? []) {
    let drawing = false;
    for (let i = 0; i < line.length; i += 2) {
      const point = place(line[i + 1], line[i]);
      if (!point) drawing = false;
      else if (drawing) context.lineTo(point.x, point.y);
      else {
        context.moveTo(point.x, point.y);
        drawing = true;
      }
    }
  }
  context.strokeStyle = "rgba(255, 255, 255, 0.75)";
  context.lineWidth = pixelRatio;
  context.stroke();
  context.restore();

  context.textAlign = "center";
  context.lineJoin = "round";
  context.strokeStyle = "rgba(3, 18, 34, 0.85)";
  context.lineWidth = 3 * pixelRatio;
  const write = (text: string, x: number, y: number, color: string) => {
    context.strokeText(text, x, y);
    context.fillStyle = color;
    context.fillText(text, x, y);
  };

  const taken: Box[] = [];
  if (selected) {
    context.font = `500 ${14 * pixelRatio}px ${font}`;
    const width = context.measureText(selected).width;
    const y = centre + 26 * pixelRatio;
    write(selected, centre, y, "#ffd9a8");
    // Réserve le marqueur et son nom.
    taken.push({
      x: centre - width / 2,
      y: centre - 14 * pixelRatio,
      width,
      height: 46 * pixelRatio,
    });
  }

  context.font = `500 ${11 * pixelRatio}px ${font}`;
  let count = 0;
  for (const [name, latitude, longitude] of data?.cities ?? []) {
    if (count >= MAX_NEIGHBOURS) break;
    if (name === selected) continue;
    const point = place(latitude, longitude);
    if (!point) continue;
    const width = context.measureText(name).width + 8 * pixelRatio;
    const box = {
      x: point.x - width / 2,
      y: point.y - 17 * pixelRatio,
      width,
      height: 22 * pixelRatio,
    };
    const outside = [box.x, box.x + box.width].some(
      (x) => Math.hypot(x - centre, point.y - centre) > radius * 0.97,
    );
    if (outside || taken.some((other) => overlaps(box, other))) continue;

    taken.push(box);
    count++;
    context.beginPath();
    context.arc(point.x, point.y, 2.5 * pixelRatio, 0, Math.PI * 2);
    context.fillStyle = "#ffffff";
    context.fill();
    write(name, point.x, point.y - 6 * pixelRatio, "#ffffff");
  }
}