/**
 * Dessin du feu continu (« feu doux ») : trois couches dont le bord ondule sous un bruit qui défile
 * vers le haut, et des étincelles. Fonctions pures sur un contexte 2D. Deux usages : la série de
 * l'accueil (repère : les pastilles à la hauteur `TRACK_Y`, canvas de `VIEW_HEIGHT` unités) et la
 * version basse des barres du HUD (`BarFire.tsx`).
 */

/** Hauteur du repère, et position du trait de la série dans ce repère. */
export const VIEW_HEIGHT = 153;
export const TRACK_Y = 128;

/** Hauteurs (lit, pastilles, dernier jour), vitesse, rugosité du bord et nombre d'étincelles. */
export const FIRE = { base: 10, peak: 30, last: 40, speed: 0.9, rough: 0.5, embers: 6 } as const;

/**
 * Feu de la série (accueil) : il épouse la barre (décision client du 01/12) — une gaine autour du trait et des
 * pastilles atteintes, qui ne dépasse que de quelques unités, avec de temps en temps une langue un peu plus haute.
 * `bar` : demi-épaisseur du trait ; `pill` : rayon d'une pastille ; `lick` : débord habituel ; `spike` : langue rare.
 */
export const TRAIL = { bar: 6, pill: 13, lick: 5, spike: 7, embers: 4 } as const;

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

/** Demi-épaisseur de la forme à couvrir en `x` : le trait, et un disque autour de chaque pastille atteinte. */
export function fireProfile(x: number, reached: readonly number[]) {
  return reached.reduce<number>((half, center) => {
    const d = x - center;
    return Math.abs(d) < TRAIL.pill ? Math.max(half, Math.sqrt(TRAIL.pill * TRAIL.pill - d * d)) : half;
  }, TRAIL.bar);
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

/** Feu de la série de l'accueil, autour du trait et des pastilles atteintes (centres en `x`). */
export function drawTrailFire(
  ctx: CanvasRenderingContext2D,
  t: number,
  reached: readonly number[],
  colors: FireColors,
) {
  const [first] = reached;
  if (first === undefined) return;
  const a = first - 16;
  const b = (reached.at(-1) ?? first) + 16;
  const layers = [
    { grow: 3, k: 1, size: 1, color: colors.red },
    { grow: 1, k: 0.6, size: 0.85, color: colors.orange },
    { grow: 0, k: 0.3, size: 0.5, color: colors.yellow },
  ];
  layers.forEach(({ grow, k, size, color }, layer) => {
    const lift = (x: number) => {
      // Entrée et sortie arrondies aux deux bouts du feu.
      const edge = Math.max(0, Math.min(1, (x - a) / 12, (b - x) / 12));
      const shape = (fireProfile(x, reached) * size + grow) * Math.sqrt(edge);
      // Bord vivant : petit frémissement continu, et parfois une langue qui dépasse un peu plus.
      const n = fbm(x * 0.09 - t * FIRE.speed * (0.9 + layer * 0.25) + layer * 31);
      const flick = noise(x * 0.2 + t * FIRE.speed * 3 + layer * 7);
      return { shape, over: (TRAIL.lick * flick + Math.pow(n, 4) * TRAIL.spike) * k * edge };
    };
    ctx.beginPath();
    // Bord haut, de gauche à droite : il dépasse la forme et lèche vers le haut.
    for (let x = a; x <= b; x += 2) {
      const { shape, over } = lift(x);
      if (x === a) ctx.moveTo(x, TRACK_Y - shape - over);
      else ctx.lineTo(x, TRACK_Y - shape - over);
    }
    // Bord bas, de droite à gauche : il suit la forme ; le cœur jaune reste un peu au-dessus du trait.
    for (let x = b; x >= a; x -= 2) ctx.lineTo(x, TRACK_Y + lift(x).shape - (layer === 2 ? 2 : 0));
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  });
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
