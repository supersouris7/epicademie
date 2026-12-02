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

/** Zigzag franc de `from` à `to` : écarts alternés d'un côté à l'autre, angles marqués. */
function zigzag(from: Point, to: Point, steps: number, spread: number, rnd: () => number): Point[] {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  const points: Point[] = [from];
  for (let i = 1; i < steps; i++) {
    const k = i / steps;
    const jitter = (i % 2 ? 1 : -1) * spread * (0.6 + 0.4 * rnd()) * (1 - k * 0.3);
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
  const steps = Math.max(4, Math.round(dist / 130));
  const main = zigzag(from, target, steps, Math.min(120, dist * 0.2), rnd);
  const forks = Array.from({ length: branches }, () => {
    const at = main[1 + Math.floor(rnd() * (main.length - 3))] ?? from;
    const side = rnd() < 0.5 ? -1 : 1;
    const end = { x: at.x + side * (60 + rnd() * 80), y: at.y + 60 + rnd() * 90 };
    return zigzag(at, end, 3, 26, rnd);
  });
  return { main, branches: forks };
}

/** Durées d'une frappe (s) : tracé qui se dessine, éclair tenu, éteint 60 ms, second éclair, disparition. */
export const DRAW = 0.1;
const OFF_AT = 0.22;
const ON_AGAIN = 0.28;
const FADE_AT = 0.4;
export const FADE = 0.5;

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

/** Part du tracé visible (0 à 1) et opacité à l'instant `age` (s) d'une frappe (double flash). */
export function strikePhase(age: number): { drawn: number; alpha: number } {
  const drawn = Math.min(1, age / DRAW);
  if (age < OFF_AT) return { drawn, alpha: 1 };
  if (age < ON_AGAIN) return { drawn, alpha: 0 };
  return { drawn, alpha: age < FADE_AT ? 1 : Math.max(0, 1 - (age - FADE_AT) / (FADE - FADE_AT)) };
}

/** Force de l'impact (0 à 1) : au contact, puis un second coup, plus faible, au retour de l'éclair. */
export function impactStrength(age: number): number {
  const first = age >= DRAW ? Math.max(0, 1 - (age - DRAW) / 0.3) : 0;
  const second = age >= ON_AGAIN ? 0.7 * Math.max(0, 1 - (age - ON_AGAIN) / 0.2) : 0;
  return Math.max(first, second);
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

/** Épaisseur à la distance `d` d'un tracé de longueur `total` : large à l'origine, pointe à l'impact. */
const widthAt = (w0: number, d: number, total: number) => w0 * Math.max(0, 1 - d / total) ** 0.8;

/** Contour plein d'un éclair effilé (angles vifs) : côté gauche aller, côté droit retour. */
export function boltPolygon(points: readonly Point[], w0: number, total: number): Point[] {
  const left: Point[] = [];
  const right: Point[] = [];
  let d = 0;
  points.forEach((p, i) => {
    const prev = points[i - 1] ?? p;
    const next = points[i + 1] ?? p;
    const inLen = Math.hypot(p.x - prev.x, p.y - prev.y);
    const dx = next.x - prev.x;
    const dy = next.y - prev.y;
    const len = Math.hypot(dx, dy) || 1;
    d += i ? inLen : 0;
    const half = widthAt(w0, d, total) / 2;
    // Pointe nette : les sommets d'angle vif s'écartent un peu plus (jointure franche).
    const nx = (-dy / len) * half * 1.35;
    const ny = (dx / len) * half * 1.35;
    left.push({ x: p.x + nx, y: p.y + ny });
    right.push({ x: p.x - nx, y: p.y - ny });
  });
  return [...left, ...right.reverse()];
}

const length = (points: readonly Point[]) =>
  points.slice(1).reduce((sum, p, i) => sum + Math.hypot(p.x - (points[i]?.x ?? 0), p.y - (points[i]?.y ?? 0)), 0);

function fill(ctx: CanvasRenderingContext2D, polygon: readonly Point[]) {
  ctx.beginPath();
  polygon.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
  ctx.closePath();
}

export type Look = { readonly color: string; readonly drawn: number; readonly alpha: number; readonly scale: number };

/** Dessin en aplat, sans flou : contour #120a2e, bande de la rareté, cœur très clair ; arêtes vives. */
export function drawBolt(ctx: CanvasRenderingContext2D, bolt: Bolt, { color, drawn, alpha, scale }: Look) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.lineJoin = 'miter';
  ctx.miterLimit = 4;
  ctx.lineWidth = 7 * Math.min(scale, 1.6);
  ctx.strokeStyle = '#120a2e';
  const paths = [{ points: bolt.main, w0: 34 * scale }, ...bolt.branches.map((points) => ({ points, w0: 15 * scale }))];
  for (const { points, w0 } of paths) {
    const total = length(points);
    const shown = portion(points, drawn);
    if (shown.length < 2) continue;
    fill(ctx, boltPolygon(shown, w0, total));
    ctx.stroke();
    ctx.fillStyle = color;
    ctx.fill();
    fill(ctx, boltPolygon(shown, w0 * 0.45, total));
    ctx.fillStyle = '#fffbe0';
    ctx.fill();
  }
  ctx.restore();
}

/** Éclat à l'impact, autour du coffre : disque cerné de la rareté qui retombe avec `strength` (0 à 1). */
export function drawImpact(ctx: CanvasRenderingContext2D, at: Point, color: string, strength: number, scale = 1) {
  if (strength <= 0) return;
  const radius = 120 * Math.min(scale, 1.6) * (0.7 + 0.3 * strength);
  ctx.save();
  ctx.globalAlpha = strength;
  for (const [fillStyle, r] of [
    ['#120a2e', radius + 7],
    [color, radius],
    ['#fffbe0', radius * 0.7],
  ] as const) {
    ctx.fillStyle = fillStyle;
    ctx.beginPath();
    ctx.arc(at.x, at.y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
