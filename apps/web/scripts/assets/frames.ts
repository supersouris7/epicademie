/**
 * Contours d'avatar à partir de la planche du client, déjà transparente : seule la colonne de
 * droite sert (de haut en bas : base, bronze, argent, or, diamant).
 *
 *   pnpm --filter @epicademie/web assets:frames
 *
 * Chaque contour est remis à l'échelle sur son emplacement rond (repéré à sa couleur unie) puis
 * centré sur lui dans un cadre commun.
 */
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { FRAME_BOX, FRAMES } from '../../src/design/frames.ts';
import { contentBox, type Box, type Rgba } from './image.ts';
import { clean, crop, largestShape, shapeBoxes } from './sprites.ts';

const SHEET = fileURLToPath(new URL('../../assets-src/originals/rewards/frames/planche-contours.png', import.meta.url));
const OUT = fileURLToPath(new URL('../../public/assets/rewards/frames/', import.meta.url));
/** Pixels plus transparents : voile de détourage, retirés. */
const MIN_ALPHA = 40;
/** Au-delà, un pixel est plein (le générateur livre une opacité de 250 environ). */
const FULL_ALPHA = 240;
/** Écart de couleur toléré à l'intérieur de l'emplacement rond. */
const SLOT_TOLERANCE = 24;

async function load(): Promise<Rgba> {
  const { data, info } = await sharp(SHEET).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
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

/** Boîte de l'emplacement rond : zone de couleur unie qui contient le centre du contour. */
function slotBox(img: Rgba): Box {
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

/** Contour mis à l'échelle sur son emplacement rond, posé au centre du cadre commun. */
async function place(img: Rgba, name: string) {
  const slot = slotBox(img);
  const scale = FRAME_BOX.slot / ((slot.width + slot.height) / 2);
  const width = Math.round(img.width * scale);
  const height = Math.round(img.height * scale);
  const body = await sharp(img.data, { raw: { width: img.width, height: img.height, channels: 4 } })
    .resize(width, height, { fit: 'fill' })
    .png()
    .toBuffer();
  const left = Math.round(FRAME_BOX.width / 2 - (slot.left + slot.width / 2) * scale);
  const top = Math.round(FRAME_BOX.height / 2 - (slot.top + slot.height / 2) * scale);
  if (left < 1 || top < 1 || left + width >= FRAME_BOX.width || top + height >= FRAME_BOX.height) {
    throw new Error(`${name} dépasse de son cadre : ${left},${top} ${width}×${height}`);
  }
  const canvas = { width: FRAME_BOX.width, height: FRAME_BOX.height, channels: 4 as const };
  await sharp({ create: { ...canvas, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite([{ input: body, left, top }])
    .webp({ quality: 90, alphaQuality: 100, effort: 6 })
    .toFile(join(OUT, `${name}.webp`));
  return name;
}

export async function cutFrames(): Promise<string[]> {
  mkdirSync(OUT, { recursive: true });
  const sheet = await load();
  // Colonne de droite seule : la gauche (ceintures) ne sert pas.
  const half = Math.ceil(sheet.width * 0.57);
  const column = crop(sheet, { left: half, top: 0, width: sheet.width - half, height: sheet.height });
  const boxes = shapeBoxes(column, FRAMES.length, 128);
  if (boxes.length !== FRAMES.length) throw new Error(`${boxes.length} contours au lieu de ${FRAMES.length}`);
  const written: string[] = [];
  for (const [i, frame] of FRAMES.entries()) {
    const box = boxes[i];
    if (!box) continue;
    // Marge : le contour adouci dépasse de la forme pleine.
    const wide = { left: box.left - 3, top: box.top - 3, width: box.width + 6, height: box.height + 6 };
    written.push(await place(isolate(column, wide), frame));
  }
  return written;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  for (const name of await cutFrames()) console.log(`✓ ${name}.webp`);
}
