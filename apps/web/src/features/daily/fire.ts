/**
 * Dessin du feu continu de la série (« feu doux ») : trois couches dont le bord ondule sous un bruit
 * qui défile vers le haut, et des étincelles. Fonctions pures sur un contexte 2D, dans un repère propre
 * au feu : les pastilles sont à la hauteur `TRACK_Y`, le canvas mesure `VIEW_HEIGHT` unités.
 */

/** Hauteur du repère, et position du trait de la série dans ce repère. */
export const VIEW_HEIGHT = 153;
export const TRACK_Y = 128;
/** Le feu descend sous la barre : les pastilles atteintes sont entièrement dans les flammes. */
const BOTTOM = TRACK_Y + 19;

/** Hauteurs (lit, pastilles, dernier jour), vitesse, rugosité du bord et nombre d'étincelles. */
export const FIRE = { base: 10, peak: 30, last: 40, speed: 0.9, rough: 0.5, embers: 6 } as const;

/** Débord du feu avant la première pastille et après la dernière atteinte. */
const LEAD = 24;
const TAIL = 28;

export interface FireColors {
  readonly red: string;
  readonly orange: string;
  readonly yellow: string;
  readonly spark: string;
}

/** Teintes du feu, lues sur les variables `--fire-*` de l'élément. */
export function readColors(el: Element): FireColors {
  const style = getComputedStyle(el);
  const color = (name: string) => style.getPropertyValue(`--fire-${name}`).trim();
  return { red: color('red'), orange: color('orange'), yellow: color('yellow'), spark: color('spark') };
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

/** Les trois couches du feu à l'instant `t` (s), sous les pastilles atteintes (centres en `x`). */
export function drawFire(ctx: CanvasRenderingContext2D, t: number, reached: readonly number[], colors: FireColors) {
  const [first] = reached;
  if (first === undefined) return;
  const a = first - LEAD;
  const b = (reached.at(-1) ?? first) + TAIL;
  const layers = [
    { k: 1, color: colors.red },
    { k: 0.72, color: colors.orange },
    { k: 0.44, color: colors.yellow },
  ];
  layers.forEach(({ k, color }, layer) => {
    ctx.beginPath();
    ctx.moveTo(a, BOTTOM - 8);
    for (let x = a; x <= b; x += 3) {
      // Entrée et sortie en pente douce aux deux bouts du feu.
      const edge = Math.max(0, Math.min(1, (x - a) / 26, (b - x) / 26));
      const height = (fireProfile(x, reached) + 16) * k * edge;
      // Les langues montent : le bruit défile avec le temps, chaque couche à son rythme.
      const n = fbm(x * 0.035 - t * FIRE.speed * (0.9 + layer * 0.25) + layer * 31);
      const tongue = Math.pow(n, 1.6) * FIRE.rough * 2;
      const flick = 0.85 + 0.3 * noise(x * 0.08 + t * FIRE.speed * 3 + layer * 7);
      ctx.lineTo(x, BOTTOM - height * (0.55 + tongue) * flick);
    }
    ctx.lineTo(b, BOTTOM - 8);
    // Bas arrondi, un peu plus bas que les pastilles.
    ctx.quadraticCurveTo((a + b) / 2, BOTTOM + 6 * (1 - layer * 0.4), a, BOTTOM - 8);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  });
}

/** Étincelle neuve, quelque part entre les abscisses `from` et `to`. */
function spark(from: number, to: number): Ember {
  return {
    x: from + Math.random() * (to - from),
    y: TRACK_Y - 10,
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
