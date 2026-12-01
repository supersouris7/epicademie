/**
 * Dessin du feu continu (« feu doux ») : trois couches dont le bord ondule sous un bruit qui défile
 * vers le haut, et des étincelles. Fonctions pures sur un contexte 2D. Deux usages : la série de
 * l'accueil (repère : les pastilles à la hauteur `TRACK_Y`, canvas de `VIEW_HEIGHT` unités) et la
 * version basse des barres du HUD (`BarFire.tsx`).
 */

/** Hauteur du repère, et position du trait de la série dans ce repère. */
export const VIEW_HEIGHT = 153;
export const TRACK_Y = 128;
/** Le feu descend sous la barre : les pastilles atteintes sont entièrement dans les flammes. */
const BOTTOM = TRACK_Y + 19;

/** Hauteurs (lit, pastilles, dernier jour), vitesse, rugosité du bord et nombre d'étincelles. */
export const FIRE = { base: 14, peak: 46, last: 62, speed: 0.9, rough: 0.55, embers: 10 } as const;

/** Débord du feu avant la première pastille et après la dernière atteinte. */
const LEAD = 24;
const TAIL = 28;

export interface FireColors {
  readonly red: string;
  readonly orange: string;
  readonly yellow: string;
  readonly spark: string;
}

export interface Ember {
  x: number;
  y: number;
  readonly vx: number;
  readonly vy: number;
  readonly r: number;
  life: number;
  readonly max: number;
}

/** Valeurs aléatoires fixes, interpolées par le bruit. */
const TABLE = Array.from({ length: 512 }, (_, i) => Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1);
const at = (i: number) => TABLE[((i % 512) + 512) % 512] ?? 0;
const smooth = (t: number) => t * t * (3 - 2 * t);

/** Bruit à une dimension, lissé, entre 0 et 1. */
export function noise(x: number) {
  const i = Math.floor(x);
  const a = at(i);
  return a + (at(i + 1) - a) * smooth(x - i);
}

/** Deux octaves de bruit. */
const fbm = (x: number) => noise(x) * 0.65 + noise(x * 2.3 + 17) * 0.35;

/** Hauteur du feu en `x` : un lit bas continu, des montées douces sur les pastilles atteintes. */
export function fireProfile(x: number, reached: readonly number[]) {
  return reached.reduce<number>((height, center, i) => {
    const peak = i === reached.length - 1 ? FIRE.last : FIRE.peak;
    const d = (x - center) / 30;
    return height + (peak - FIRE.base) * Math.exp(-d * d);
  }, FIRE.base);
}

/** Forme d'un feu : son étendue, sa base, son allure. */
export interface FireShape {
  readonly from: number;
  readonly to: number;
  /** Ligne de base des flammes, remontée de `lip` aux deux bouts et bombée de `belly` en dessous. */
  readonly bottom: number;
  readonly lip: number;
  readonly belly: number;
  /** Longueur des pentes d'entrée et de sortie. */
  readonly edge: number;
  readonly speed: number;
  readonly rough: number;
  readonly height: (x: number) => number;
}

/** Les trois couches d'un feu à l'instant `t` (s). */
export function drawFlames(ctx: CanvasRenderingContext2D, t: number, shape: FireShape, colors: FireColors) {
  const { from: a, to: b, bottom, lip } = shape;
  const layers = [
    { k: 1, color: colors.red },
    { k: 0.72, color: colors.orange },
    { k: 0.44, color: colors.yellow },
  ];
  layers.forEach(({ k, color }, layer) => {
    ctx.beginPath();
    ctx.moveTo(a, bottom - lip);
    for (let x = a; x <= b; x += 3) {
      // Entrée et sortie en pente douce aux deux bouts du feu.
      const edge = Math.max(0, Math.min(1, (x - a) / shape.edge, (b - x) / shape.edge));
      const height = shape.height(x) * k * edge;
      // Les langues montent : le bruit défile avec le temps, chaque couche à son rythme.
      const n = fbm(x * 0.035 - t * shape.speed * (0.9 + layer * 0.25) + layer * 31);
      const tongue = Math.pow(n, 1.6) * shape.rough * 2;
      const flick = 0.85 + 0.3 * noise(x * 0.08 + t * shape.speed * 3 + layer * 7);
      ctx.lineTo(x, bottom - height * (0.55 + tongue) * flick);
    }
    ctx.lineTo(b, bottom - lip);
    // Bas arrondi.
    ctx.quadraticCurveTo((a + b) / 2, bottom + shape.belly * (1 - layer * 0.4), a, bottom - lip);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  });
}

/** Feu de la série de l'accueil, sous les pastilles atteintes (centres en `x`). */
export function drawTrailFire(
  ctx: CanvasRenderingContext2D,
  t: number,
  reached: readonly number[],
  colors: FireColors,
) {
  const [first] = reached;
  if (first === undefined) return;
  drawFlames(
    ctx,
    t,
    {
      from: first - LEAD,
      to: (reached.at(-1) ?? first) + TAIL,
      bottom: BOTTOM,
      lip: 8,
      // Un peu plus bas que les pastilles.
      belly: 6,
      edge: 26,
      speed: FIRE.speed,
      rough: FIRE.rough,
      height: (x) => fireProfile(x, reached) + 16,
    },
    colors,
  );
}

/** D'où partent les étincelles, combien, et leur échelle (1 : la série de l'accueil). */
export interface SparkSource {
  readonly from: number;
  readonly to: number;
  readonly y: number;
  readonly count: number;
  readonly scale: number;
}

/** Étincelle neuve, quelque part au-dessus de la source. */
function spark({ from, to, y }: SparkSource): Ember {
  return {
    x: from + Math.random() * (to - from),
    y,
    vx: (Math.random() - 0.5) * 14,
    vy: -(25 + Math.random() * 45),
    r: 1.4 + Math.random() * 1.8,
    life: 0,
    max: 0.9 + Math.random() * 1.2,
  };
}

/** Fait monter les étincelles de `dt` secondes et les dessine ; rend celles qui restent. */
export function drawEmbers(
  ctx: CanvasRenderingContext2D,
  dt: number,
  embers: Ember[],
  source: SparkSource,
  colors: FireColors,
) {
  while (embers.length < source.count) embers.push(spark(source));
  const alive = embers.filter((e) => (e.life += dt) < e.max);
  for (const e of alive) {
    e.x += e.vx * source.scale * dt;
    e.y += e.vy * source.scale * dt;
    const k = 1 - e.life / e.max;
    ctx.globalAlpha = Math.min(1, k * 1.5);
    ctx.beginPath();
    ctx.arc(e.x, e.y, (e.r * k + 0.4) * source.scale, 0, Math.PI * 2);
    ctx.fillStyle = e.r > 2.4 ? colors.yellow : colors.spark;
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  return alive;
}
