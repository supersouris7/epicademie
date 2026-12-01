/**
 * Dessin du feu continu de la série (« feu doux ») : trois couches dont le bord ondule sous un bruit
 * qui défile vers le haut, et des étincelles. Fonctions pures sur un contexte 2D, dans un repère propre
 * au feu : les pastilles sont à la hauteur `TRACK_Y`, le canvas mesure `VIEW_HEIGHT` unités.
 */

/** Hauteur du repère, et position du trait de la série dans ce repère. */
export const VIEW_HEIGHT = 153;
export const TRACK_Y = 128;
/**
 * Le feu épouse la barre (décision client du 01/12) : une gaine de flammes autour du trait et des pastilles
 * atteintes, qui ne dépasse que de quelques unités ; de temps en temps une langue un peu plus haute.
 * `bar` : demi-épaisseur du trait ; `pill` : rayon d'une pastille ; `lick` : débord habituel ; `spike` : langue rare.
 */
export const FIRE = { bar: 6, pill: 13, lick: 5, spike: 7, speed: 0.9, embers: 4 } as const;

/** Débord du feu avant la première pastille et après la dernière atteinte. */
const LEAD = 16;
const TAIL = 16;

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
    return Math.abs(d) < FIRE.pill ? Math.max(half, Math.sqrt(FIRE.pill * FIRE.pill - d * d)) : half;
  }, FIRE.bar);
}

/** Les trois couches du feu à l'instant `t` (s), autour du trait et des pastilles atteintes (centres en `x`). */
export function drawFire(ctx: CanvasRenderingContext2D, t: number, reached: readonly number[], colors: FireColors) {
  const [first] = reached;
  if (first === undefined) return;
  const a = first - LEAD;
  const b = (reached.at(-1) ?? first) + TAIL;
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
      const spike = Math.pow(n, 4) * FIRE.spike;
      return { shape, over: (FIRE.lick * flick + spike) * k * edge };
    };
    ctx.beginPath();
    // Bord haut, de gauche à droite : il dépasse la forme et lèche vers le haut.
    for (let x = a; x <= b; x += 2) {
      const { shape, over } = lift(x);
      const y = TRACK_Y - shape - over;
      if (x === a) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    // Bord bas, de droite à gauche : il suit la forme, à peine plus large.
    for (let x = b; x >= a; x -= 2) {
      const { shape } = lift(x);
      // Le cœur (jaune) reste un peu plus haut : il brûle au-dessus du trait.
      ctx.lineTo(x, TRACK_Y + shape - (layer === 2 ? 2 : 0));
    }
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  });
}

/** Étincelle neuve, quelque part entre les abscisses `from` et `to`. */
function spark(from: number, to: number): Ember {
  return {
    x: from + Math.random() * (to - from),
    y: TRACK_Y - FIRE.pill,
    vx: (Math.random() - 0.5) * 14,
    vy: -(15 + Math.random() * 25),
    r: 1.4 + Math.random() * 1.8,
    life: 0,
    max: 0.6 + Math.random() * 0.8,
  };
}

/** Fait monter les étincelles de `dt` secondes et les dessine ; rend celles qui restent. */
export function drawEmbers(
  ctx: CanvasRenderingContext2D,
  dt: number,
  embers: Ember[],
  reached: readonly number[],
  colors: FireColors,
) {
  const [first] = reached;
  if (first === undefined) return [];
  while (embers.length < FIRE.embers) embers.push(spark(first, reached.at(-1) ?? first));
  const alive = embers.filter((e) => (e.life += dt) < e.max);
  for (const e of alive) {
    e.x += e.vx * dt;
    e.y += e.vy * dt;
    const k = 1 - e.life / e.max;
    ctx.globalAlpha = Math.min(1, k * 1.5);
    ctx.beginPath();
    ctx.arc(e.x, e.y, e.r * k + 0.4, 0, Math.PI * 2);
    ctx.fillStyle = e.r > 2.4 ? colors.yellow : colors.spark;
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  return alive;
}
