/**
 * Dessin du feu continu (« feu doux ») : trois couches dont le bord ondule sous un bruit qui défile
 * vers le haut, et des étincelles. Fonctions pures sur un contexte 2D : la série de l'accueil (repère :
 * le trait à la hauteur `TRACK_Y`, canvas de `VIEW_HEIGHT` unités) et l'ouverture du jour.
 * Les barres du HUD n'ont plus de feu : voir `../energy/`.
 */

/** Hauteur du repère, et position du trait de la série dans ce repère. */
export const VIEW_HEIGHT = 164;
export const TRACK_Y = 132;

/**
 * Feu de la barre de la série (accueil) : variante « feu doux » (décision client du 01/12) — le feu brûle
 * PAR-DESSUS la partie parcourue et descend sous la barre, les pastilles atteintes sont entièrement cachées.
 * Unités du repère (1 unité = 1 px d'un téléphone) : `track` épaisseur du gris du trait ; `rim` diamètre d'une
 * pastille, bordure noire comprise ; `base` / `pic` / `last` hauteur du bord ondulant (sur le trait, sur une
 * pastille atteinte, sur le dernier jour) ; `speed` allure du bruit ; `rough` rugosité du bord ; `embers`
 * étincelles qui montent.
 */
export const TRAIL = {
  track: 6,
  rim: 26,
  base: 14,
  pic: 46,
  last: 62,
  speed: 0.9,
  rough: 0.55,
  embers: 10,
} as const;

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

/**
 * Hauteur du bord du feu au-dessus du trait en `x` : `base` sur le trait, `pic` sur une pastille atteinte
 * (centres en `reached`), `last` sur le dernier jour atteint. Le dôme de chaque pastille fond dans le trait.
 */
export function trailHeight(reached: readonly number[], x: number) {
  const rim = TRAIL.rim / 2;
  let h: number = TRAIL.base;
  for (const center of reached) {
    const d = x - center;
    if (Math.abs(d) < rim) {
      const dome = Math.sqrt(rim * rim - d * d) / rim;
      h = Math.max(h, TRAIL.base + (TRAIL.pic - TRAIL.base) * dome);
    }
  }
  const last = reached.at(-1);
  if (last !== undefined) {
    const d = x - last;
    if (Math.abs(d) < rim) {
      const dome = Math.sqrt(rim * rim - d * d) / rim;
      h = Math.max(h, TRAIL.base + (TRAIL.last - TRAIL.base) * dome);
    }
  }
  return h;
}

/**
 * Feu continu de la barre de la série, à l'instant `t` (s) : un corps rouge franc couvre le trait et les
 * pastilles atteintes de la première à la dernière — entièrement cachées, le feu descend sous la barre —
 * puis trois couches (rouge, orange, jaune) dont le bord ondule montent au-dessus, plus haut sur les
 * pastilles atteintes et plus haut encore sur le dernier jour (centres en `reached`, trait en `y`).
 */
export function drawBarFire(
  ctx: CanvasRenderingContext2D,
  t: number,
  reached: readonly number[],
  colors: FireColors,
  y: number,
) {
  const first = reached[0];
  const last = reached.at(-1);
  if (first === undefined || last === undefined) return;
  const rim = TRAIL.rim / 2;
  const from = first - rim;
  const to = last + rim;
  /** Ligne de base du feu : sous les pastilles, pour qu'elles soient entièrement cachées. */
  const bottom = y + rim + 4;
  // Corps franc : le trait et les disques atteints (bordure comprise) ne se voient plus.
  ctx.fillStyle = colors.red;
  ctx.beginPath();
  ctx.roundRect(from, y - rim, to - from, 2 * rim + 4, rim);
  ctx.fill();
  drawFlames(
    ctx,
    t,
    {
      from,
      to,
      bottom,
      lip: 3,
      belly: 4,
      edge: rim,
      speed: TRAIL.speed,
      rough: TRAIL.rough,
      height: (x) => bottom - y + trailHeight(reached, x),
    },
    colors,
  );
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
