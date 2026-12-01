/**
 * Titres : 5 ceintures, 4 emblèmes de titre de classe et 28 insignes de titre de matière, à partir
 * des deux planches du client (01/12), déjà transparentes.
 *
 *   pnpm --filter @epicademie/web assets:titles
 *
 * - Ceintures et emblèmes : neuf formes séparées, lues de gauche à droite puis de haut en bas.
 *   Chaque ceinture est remise à l'échelle sur son emplacement rond (repéré à sa couleur unie) puis
 *   centrée sur lui dans un cadre commun.
 * - Insignes : 7 matières (lignes) × 4 paliers (colonnes). Les gemmes de deux lignes voisines se
 *   touchent : chaque colonne est coupée au creux entre deux médailles.
 */
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { BOSS_MEDALS } from '@epicademie/shared';
import sharp from 'sharp';
import { BELT_FRAME, BELTS } from '../../src/design/titles.ts';
import { contentBox, type Box, type Rgba } from './image.ts';
import { clean, crop, largestShape, shapeBoxes } from './sprites.ts';

const ORIGINALS = fileURLToPath(new URL('../../assets-src/originals/rewards/titles/', import.meta.url));
const OUT = fileURLToPath(new URL('../../public/assets/rewards/titles/', import.meta.url));

/** Ordre des lignes de la planche des insignes. */
const ROWS = ['maths', 'francais', 'anglais', 'espagnol', 'sciences', 'histoire', 'geographie'] as const;
/** Pixels plus transparents : voile de détourage, retirés. */
const MIN_ALPHA = 40;
/** Au-delà, un pixel est plein (le générateur livre une opacité de 250 environ). */
const FULL_ALPHA = 240;
/** Côté des emblèmes et des insignes produits, marge comprise. */
const SIDE = 256;
const MARGIN = 4;
/** Écart de couleur toléré à l'intérieur de l'emplacement rond d'une ceinture. */
const SLOT_TOLERANCE = 24;

async function load(file: string): Promise<Rgba> {
  const { data, info } = await sharp(join(ORIGINALS, file)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const img = clean({ data, width: info.width, height: info.height }, MIN_ALPHA);
  for (let i = 3; i < img.data.length; i += 4) if ((img.data[i] ?? 0) >= FULL_ALPHA) img.data[i] = 255;
  return img;
}

/** La forme principale d'une zone de la planche, recadrée au plus près. */
function isolate(board: Rgba, box: Box): Rgba {
  const shape = largestShape(crop(board, box), 128, 3);
  const tight = contentBox(shape, 0);
  if (!tight) throw new Error('forme vide');
  return crop(shape, tight);
}

/** Boîte de l'emplacement rond : zone de couleur unie qui contient le centre de la ceinture. */
export function slotBox(img: Rgba): Box {
  const { width: w, height: h, data } = img;
  const start = Math.floor(h / 2) * w + Math.floor(w / 2);
  const color = (p: number) => [data[p * 4] ?? 0, data[p * 4 + 1] ?? 0, data[p * 4 + 2] ?? 0];
  const [r0 = 0, g0 = 0, b0 = 0] = color(start);
  const same = (p: number) => {
    const [r = 0, g = 0, b = 0] = color(p);
    return Math.hypot(r - r0, g - g0, b - b0) < SLOT_TOLERANCE;
  };
  const seen = new Uint8Array(w * h);
  const stack = [start];
  seen[start] = 1;
  let [minX, minY, maxX, maxY] = [w, h, 0, 0];
  while (stack.length > 0) {
    const p = stack.pop() ?? 0;
    const x = p % w;
    const y = (p - x) / w;
    [minX, minY] = [Math.min(minX, x), Math.min(minY, y)];
    [maxX, maxY] = [Math.max(maxX, x), Math.max(maxY, y)];
    for (const q of [x > 0 ? p - 1 : -1, x < w - 1 ? p + 1 : -1, p - w, p + w]) {
      if (q < 0 || q >= w * h || seen[q] || !same(q)) continue;
      seen[q] = 1;
      stack.push(q);
    }
  }
  return { left: minX, top: minY, width: maxX - minX + 1, height: maxY - minY + 1 };
}

const raw = (img: Rgba) => ({ raw: { width: img.width, height: img.height, channels: 4 as const } });

/** Image mise à l'échelle puis posée sur un canevas transparent, au point donné. */
async function place(
  img: Rgba,
  scale: number,
  canvas: { readonly width: number; readonly height: number },
  center: { readonly x: number; readonly y: number },
  name: string,
) {
  const width = Math.round(img.width * scale);
  const height = Math.round(img.height * scale);
  const body = await sharp(img.data, raw(img)).resize(width, height, { fit: 'fill' }).png().toBuffer();
  const left = Math.round(canvas.width / 2 - center.x * scale);
  const top = Math.round(canvas.height / 2 - center.y * scale);
  if (left < 0 || top < 0 || left + width > canvas.width || top + height > canvas.height) {
    throw new Error(`${name} dépasse de son cadre`);
  }
  await sharp({ create: { ...canvas, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite([{ input: body, left, top }])
    .webp({ quality: 90, alphaQuality: 100, effort: 6 })
    .toFile(join(OUT, `${name}.webp`));
  return name;
}

/** Formes de même échelle, chacune centrée sur un canevas carré. */
async function squares(parts: readonly { readonly name: string; readonly img: Rgba }[]) {
  const largest = Math.max(...parts.map(({ img }) => Math.max(img.width, img.height)));
  const scale = (SIDE - 2 * MARGIN) / largest;
  const written: string[] = [];
  for (const { name, img } of parts) {
    const center = { x: img.width / 2, y: img.height / 2 };
    written.push(await place(img, scale, { width: SIDE, height: SIDE }, center, name));
  }
  return written;
}

async function cutBeltsAndEmblems() {
  const board = await load('ceintures-emblemes-classe.png');
  const count = BELTS.length + BOSS_MEDALS.length;
  const shapes = shapeBoxes(board, count, 128).map((box) => {
    // Marge : le contour adouci dépasse de la forme pleine.
    const wide = { left: box.left - 3, top: box.top - 3, width: box.width + 6, height: box.height + 6 };
    return isolate(board, wide);
  });
  if (shapes.length !== count) throw new Error(`planche des ceintures : ${shapes.length} formes au lieu de ${count}`);
  const written: string[] = [];
  for (const [i, belt] of BELTS.entries()) {
    const img = shapes[i];
    if (!img) continue;
    const slot = slotBox(img);
    const diameter = (slot.width + slot.height) / 2;
    const center = { x: slot.left + slot.width / 2, y: slot.top + slot.height / 2 };
    written.push(await place(img, BELT_FRAME.slot / diameter, BELT_FRAME, center, `ceinture-${belt}`));
  }
  const emblems = BOSS_MEDALS.flatMap((tier, i) => {
    const img = shapes[BELTS.length + i];
    return img ? [{ name: `classe-${tier}`, img }] : [];
  });
  return [...written, ...(await squares(emblems))];
}

/** Nombre de pixels pleins par ligne d'une bande verticale. */
function rowWeights(img: Rgba): number[] {
  return Array.from({ length: img.height }, (_, y) => {
    let n = 0;
    for (let x = 0; x < img.width; x++) if ((img.data[(y * img.width + x) * 4 + 3] ?? 0) >= 128) n++;
    return n;
  });
}

/** Bornes des `n` médailles d'une colonne : au creux voisin de chaque division régulière. */
function cuts(weights: readonly number[], n: number): number[] {
  const first = weights.findIndex((v) => v > 0);
  const end = weights.length - [...weights].reverse().findIndex((v) => v > 0);
  const pitch = (end - first) / n;
  const inner = Array.from({ length: n - 1 }, (_, k) => {
    const mid = Math.round(first + (k + 1) * pitch);
    const reach = Math.round(pitch / 6);
    let best = mid;
    for (let y = mid - reach; y <= mid + reach; y++) if ((weights[y] ?? 0) < (weights[best] ?? 0)) best = y;
    return best;
  });
  return [first, ...inner, end];
}

async function cutInsignia() {
  const board = await load('insignes-matieres.png');
  const column = board.width / BOSS_MEDALS.length;
  const parts = BOSS_MEDALS.flatMap((tier, c) => {
    const left = Math.round(c * column);
    const strip = crop(board, { left, top: 0, width: Math.round((c + 1) * column) - left, height: board.height });
    const ys = cuts(rowWeights(strip), ROWS.length);
    return ROWS.map((subject, r) => {
      const top = ys[r] ?? 0;
      const img = isolate(strip, { left: 0, top, width: strip.width, height: (ys[r + 1] ?? 0) - top });
      return { name: `matiere-${subject}-${tier}`, img };
    });
  });
  return squares(parts);
}

export async function cutTitles(): Promise<string[]> {
  mkdirSync(OUT, { recursive: true });
  return [...(await cutBeltsAndEmblems()), ...(await cutInsignia())];
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  for (const name of await cutTitles()) console.log(`✓ ${name}.webp`);
}
