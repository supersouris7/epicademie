/**
 * Éclairs du coffre fermé : tracés en zigzag générés (aléatoires mais stables pour une graine),
 * calendrier des frappes et dessin en aplat (contour sombre, liseré de la rareté, cœur clair).
 */

export type Point = { readonly x: number; readonly y: number };
export type Bolt = { readonly main: readonly Point[]; readonly branches: readonly (readonly Point[])[] };
export type BoltRarity = 'commun' | 'rare' | 'epique' | 'legendaire';

/** Générateur pseudo-aléatoire à graine (mulberry32) : même graine, mêmes éclairs. */
export function random(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Zigzag de `from` à `to` : écarts latéraux qui se resserrent en approchant de la cible. */
function zigzag(from: Point, to: Point, steps: number, spread: number, rnd: () => number): Point[] {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  const points: Point[] = [from];
  for (let i = 1; i < steps; i++) {
    const k = i / steps;
    const jitter = (rnd() - 0.5) * 2 * spread * (1 - k * 0.6);
    points.push({ x: from.x + dx * k + nx * jitter, y: from.y + dy * k + ny * jitter });
  }
  points.push(to);
  return points;
}

/** Départ sur un bord : le haut le plus souvent, sinon un côté (dans sa moitié haute). */
function edgePoint(width: number, height: number, rnd: () => number): Point {
  const r = rnd();
  if (r < 0.55) return { x: rnd() * width, y: -10 };
  return r < 0.78 ? { x: -10, y: rnd() * height * 0.5 } : { x: width + 10, y: rnd() * height * 0.5 };
}

/** Un éclair du bord de l'écran jusqu'à `target`, avec de courtes ramifications. */
export function makeBolt(seed: number, width: number, height: number, target: Point, branches = 2): Bolt {
  const rnd = random(seed);
  const from = edgePoint(width, height, rnd);
  const dist = Math.hypot(target.x - from.x, target.y - from.y);
  const steps = Math.max(6, Math.round(dist / 55));
  const main = zigzag(from, target, steps, Math.min(70, dist * 0.14), rnd);
  const forks = Array.from({ length: branches }, () => {
    const at = main[1 + Math.floor(rnd() * (main.length - 3))] ?? from;
    const side = rnd() < 0.5 ? -1 : 1;
    const end = { x: at.x + side * (40 + rnd() * 70), y: at.y + 40 + rnd() * 80 };
    return zigzag(at, end, 3, 18, rnd);
  });
  return { main, branches: forks };
}

/** Durées d'une frappe (s) : tracé qui se dessine, éclair tenu, disparition. */
export const DRAW = 0.1;
export const HOLD = 0.3;
export const FADE = 0.45;

/** Frappes plus rapprochées et plus ramifiées pour les raretés hautes. */
const RHYTHM: Record<BoltRarity, { gap: readonly [number, number]; forks: number }> = {
  commun: { gap: [0.7, 1.4], forks: 1 },
  rare: { gap: [0.6, 1.2], forks: 2 },
  epique: { gap: [0.5, 1], forks: 2 },
  legendaire: { gap: [0.4, 0.85], forks: 3 },
};

/** Délai avant la frappe suivante : irrégulier, 1 à 2 frappes par seconde (plus vite si rare). */
export function nextGap(rarity: BoltRarity, rnd: () => number): number {
  const [lo, hi] = RHYTHM[rarity].gap;
  return lo + rnd() * (hi - lo);
}
export const forksOf = (rarity: BoltRarity) => RHYTHM[rarity].forks;

/** Part du tracé visible (0 à 1) et opacité à l'instant `age` (s) d'une frappe. */
export function strikePhase(age: number): { drawn: number; alpha: number } {
  return { drawn: Math.min(1, age / DRAW), alpha: age < HOLD ? 1 : Math.max(0, 1 - (age - HOLD) / (FADE - HOLD)) };
}

/** Les `part` premiers du chemin (0 à 1), mesurés en longueur. */
export function portion(points: readonly Point[], part: number): Point[] {
  if (part >= 1) return [...points];
  const lengths = points.slice(1).map((p, i) => Math.hypot(p.x - (points[i]?.x ?? 0), p.y - (points[i]?.y ?? 0)));
  let left = lengths.reduce((a, b) => a + b, 0) * part;
  const out: Point[] = points.slice(0, 1);
  for (const [i, l] of lengths.entries()) {
    const a = points[i];
    const b = points[i + 1];
    if (!a || !b) break;
    if (left >= l) {
      out.push(b);
      left -= l;
    } else {
      const k = l ? left / l : 0;
      out.push({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k });
      break;
    }
  }
  return out;
}

function trace(ctx: CanvasRenderingContext2D, points: readonly Point[]) {
  ctx.beginPath();
  points.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
  ctx.stroke();
}

/** Dessin en aplat, sans flou : contour #120a2e, liseré de la rareté, cœur blanc. */
export type Look = { readonly color: string; readonly drawn: number; readonly alpha: number; readonly scale: number };

export function drawBolt(ctx: CanvasRenderingContext2D, bolt: Bolt, { color, drawn, alpha, scale }: Look) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.lineJoin = 'miter';
  ctx.miterLimit = 2.5;
  ctx.lineCap = 'round';
  const paths = [portion(bolt.main, drawn), ...bolt.branches.map((b) => portion(b, drawn))];
  for (const [stroke, width] of [
    ['#120a2e', 15],
    [color, 9],
    ['#ffffff', 4],
  ] as const) {
    ctx.strokeStyle = stroke;
    paths.forEach((p, i) => {
      ctx.lineWidth = (i ? width * 0.55 : width) * scale;
      trace(ctx, p);
    });
  }
  ctx.restore();
}

/** Éclat à l'impact : disque clair cerné de la couleur de la rareté, qui retombe avec `strength` (0 à 1). */
export function drawImpact(ctx: CanvasRenderingContext2D, at: Point, color: string, strength: number, scale = 1) {
  if (strength <= 0) return;
  const radius = 34 * scale * (0.6 + 0.4 * strength);
  ctx.save();
  ctx.globalAlpha = strength;
  for (const [fill, r] of [
    ['#120a2e', radius + 6],
    [color, radius],
    ['#ffffff', radius * 0.5],
  ] as const) {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.arc(at.x, at.y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
