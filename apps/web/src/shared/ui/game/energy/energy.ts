/**
 * Dessin de l'énergie d'une barre du HUD : arcs électriques qui crépitent DANS la partie remplie (découpe
 * exacte de sa capsule), arcs qui courent le long de la bordure, étincelles brèves. Aucun flou ni ombre :
 * un halo se fait par traits larges et transparents, peu coûteux. Fonctions sur un contexte 2D, sans DOM.
 */
import type { EnergyLevel } from './level.ts';

export interface EnergyColors {
  readonly core: string;
  readonly cyan: string;
  readonly violet: string;
}

/** Partie remplie dans le repère du canvas (px CSS) ; le reste du canvas est la marge où l'énergie déborde. */
export interface Box {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
  readonly radius: number;
}

/** Marge du canvas autour de la partie remplie (px) : place des étincelles et des arcs de surcharge. */
export const MARGIN = 8;

/** Allure d'un niveau : arcs dans la barre, arcs de bordure, étincelles, arcs qui débordent, rythme (ms, 2 à 3 images), flashes, scintillement. */
export interface EnergyLook {
  readonly arcs: number;
  readonly rims: number;
  readonly sparks: number;
  readonly bolts: number;
  readonly step: number;
  /** Chance par re-tirage d'un flash bref sur toute la barre. */
  readonly flash: number;
  readonly flicker: number;
}

export const LOOKS: Record<EnergyLevel, EnergyLook> = {
  arcs: { arcs: 2, rims: 1, sparks: 0, bolts: 0, step: 50, flash: 0, flicker: 0 },
  dense: { arcs: 5, rims: 2, sparks: 5, bolts: 0, step: 42, flash: 0.04, flicker: 0.1 },
  overload: { arcs: 8, rims: 3, sparks: 10, bolts: 3, step: 34, flash: 0.1, flicker: 0.4 },
};

export interface Point {
  readonly x: number;
  readonly y: number;
}

/** Hasard à graine (mulberry32) : un rendu figé est reproductible, et rien ne dépend de `Math.random`. */
export function makeRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** Éclair en ligne brisée de `x0` à `x1`, autour de `y` (écart `amp`), toujours entre `lo` et `hi`. */
export function bolt(
  rand: () => number,
  span: { readonly x0: number; readonly x1: number },
  around: { readonly y: number; readonly amp: number },
  bounds: { readonly lo: number; readonly hi: number },
  seg = 7,
): Point[] {
  const n = Math.max(2, Math.ceil(Math.abs(span.x1 - span.x0) / seg));
  return Array.from({ length: n + 1 }, (_, i) => ({
    x: span.x0 + ((span.x1 - span.x0) * i) / n,
    y: clamp(around.y + (rand() - 0.5) * 2 * around.amp, bounds.lo, bounds.hi),
  }));
}

interface Spark {
  x: number;
  y: number;
  readonly vx: number;
  readonly vy: number;
  life: number;
  readonly max: number;
}

interface Snapshot {
  readonly lines: readonly (readonly Point[])[];
  readonly outs: readonly (readonly Point[])[];
  readonly dashes: readonly { len: number; gap: number; offset: number }[];
}

/** Liseré sombre violet sous les arcs : contraste sur le jaune, le vert, le rouge. */
const EDGE = '#2a0f5c';

/** Marge intérieure des arcs (px) : ils restent à l'intérieur de la bordure. */
const INSET = 1.5;
/** Largeur minimale (px) en dessous de laquelle rien n'est dessiné. */
const MIN_WIDTH = 4;

/** Les arcs d'un instant : dans la barre, le long de la bordure (`edge`), et débordants. */
export function strike(rand: () => number, box: Box, look: EnergyLook): Snapshot {
  const { x, y, w, h } = box;
  const lo = y + INSET;
  const hi = y + h - INSET;
  const lines = Array.from({ length: look.arcs }, (_, i) => {
    const len = Math.min(w, w * (0.12 + 0.3 * rand()) + 14);
    const x0 = x + rand() * (w - len);
    // Un arc sur trois longe la bordure du haut ou du bas ; les autres traversent la barre.
    const edge = i % 3 === 2 ? (rand() < 0.5 ? lo : hi) : undefined;
    const around = { y: edge ?? (lo + hi) / 2, amp: edge === undefined ? h * 0.38 : 1.2 };
    return bolt(rand, { x0, x1: x0 + len }, around, { lo, hi });
  });
  const outs = Array.from({ length: look.bolts }, () => {
    const up = rand() < 0.5;
    const x0 = x + rand() * w;
    const edge = up ? y : y + h;
    const reach = (MARGIN - 1) * (0.5 + 0.5 * rand()) * (up ? -1 : 1);
    return [0, 1, 2, 3].map((k) => ({
      x: clamp(x0 + (k === 0 ? 0 : (rand() - 0.5) * 8), x, x + w),
      y: edge + (reach * k) / 3,
    }));
  });
  const dashes = Array.from({ length: look.rims }, () => ({
    len: 8 + rand() * 16,
    gap: 40 + rand() * 80,
    offset: rand() * 400,
  }));
  return { lines, outs, dashes };
}

function trace(ctx: CanvasRenderingContext2D, lines: readonly (readonly Point[])[]) {
  ctx.beginPath();
  for (const line of lines) {
    line.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
  }
}

/** Liseré sombre très fin, halo large et transparent, puis cœur blanc épais : lisible sur toute couleur de barre. */
function glow(ctx: CanvasRenderingContext2D, halo: string, core: string, strong: number) {
  ctx.lineJoin = 'round';
  ctx.lineWidth = 7;
  ctx.globalAlpha = 0.4 * strong;
  ctx.strokeStyle = halo;
  ctx.stroke();
  ctx.lineWidth = 4.2;
  ctx.globalAlpha = 0.85 * strong;
  ctx.strokeStyle = EDGE;
  ctx.stroke();
  ctx.lineWidth = 2.2;
  ctx.globalAlpha = strong;
  ctx.strokeStyle = core;
  ctx.stroke();
}

/** Image d'un canvas : efface-t-elle d'abord ? Non, c'est à l'appelant (la boucle) de le faire. */
export type EnergyFrame = (ctx: CanvasRenderingContext2D, now: number, dt: number) => void;

/**
 * Prépare l'énergie d'une barre : `now` en ms. `still` : une seule image figée, sans étincelle ni
 * scintillement (animations réduites).
 */
export function createEnergy(box: Box, level: EnergyLevel, colors: EnergyColors, still: boolean): EnergyFrame {
  const look = LOOKS[level];
  const rand = makeRandom(244 + level.length);
  let sparks: Spark[] = [];
  let shot: Snapshot | undefined;
  let nextAt = 0;
  let strong = 1;
  let flash = false;
  const small = box.w < MIN_WIDTH || box.h < MIN_WIDTH;

  const spawn = (from: Snapshot) => {
    const line = from.lines[Math.floor(rand() * from.lines.length)];
    const p = line?.[Math.floor(rand() * line.length)];
    if (!p) return;
    const dir = p.y < box.y + box.h / 2 ? -1 : 1;
    const max = 0.12 + rand() * 0.1;
    sparks.push({ x: p.x, y: p.y, vx: (rand() - 0.5) * 50, vy: dir * (25 + rand() * 25), life: max, max });
  };

  return (ctx, now, dt) => {
    if (small) return;
    if (!shot || (!still && now >= nextAt)) {
      shot = strike(rand, box, look);
      nextAt = now + look.step * (0.7 + 0.6 * rand());
      if (!still) for (let i = 0; i < Math.ceil(look.sparks / 3) && sparks.length < look.sparks * 2; i++) spawn(shot);
      strong = still ? 1 : 1 - look.flicker * rand();
      flash = !still && rand() < look.flash;
    }
    const { x, y, w, h, radius } = box;
    const glowColor = level === 'arcs' ? colors.cyan : colors.violet;
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, radius);
    ctx.clip();
    // Halo : voile léger sur toute la partie remplie, lueur le long de la bordure.
    ctx.globalAlpha = 0.16 * strong;
    ctx.fillStyle = colors.cyan;
    ctx.fillRect(x, y, w, h);
    if (flash) {
      // Flash bref sur toute la barre (niveaux élevés).
      ctx.globalAlpha = 0.4;
      ctx.fillStyle = colors.core;
      ctx.fillRect(x, y, w, h);
    }
    ctx.globalAlpha = 0.22 * strong;
    ctx.lineWidth = 6;
    ctx.strokeStyle = glowColor;
    ctx.stroke();
    // Arcs : cyan, plus un arc sur deux en violet dès le niveau dense.
    const violet = level === 'arcs' ? [] : shot.lines.filter((_, i) => i % 2 === 1);
    trace(
      ctx,
      shot.lines.filter((l) => !violet.includes(l)),
    );
    glow(ctx, colors.cyan, colors.core, strong);
    if (violet.length) {
      trace(ctx, violet);
      glow(ctx, colors.violet, colors.core, strong);
    }
    // Arcs de bordure : tirets qui courent le long de la capsule, exactement sur sa forme.
    ctx.beginPath();
    ctx.roundRect(x + INSET, y + INSET, w - 2 * INSET, h - 2 * INSET, Math.max(0, radius - INSET));
    for (const d of shot.dashes) {
      ctx.setLineDash([d.len, d.gap]);
      ctx.lineDashOffset = d.offset;
      glow(ctx, colors.cyan, colors.core, strong);
    }
    ctx.setLineDash([]);
    ctx.restore();

    // Hors découpe : arcs de surcharge qui sortent un peu de la barre, étincelles.
    ctx.save();
    if (shot.outs.length) {
      trace(ctx, shot.outs);
      glow(ctx, colors.violet, colors.core, strong);
    }
    ctx.globalAlpha = 1;
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = colors.core;
    ctx.beginPath();
    for (const s of sparks) {
      s.life -= dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      if (s.life <= 0) continue;
      ctx.moveTo(s.x, s.y);
      ctx.lineTo(s.x - s.vx * 0.04, s.y - s.vy * 0.04);
    }
    ctx.stroke();
    ctx.restore();
    sparks = sparks.filter((s) => s.life > 0);
  };
}
