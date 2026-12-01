/**
 * Flamme du feu de la semaine : tire des images fournies par le client
 * (assets-src/originals/effects/flame) la flamme complète et les quatre couches animées de la planche
 * 2×2 (grande flamme, flamme intérieure, volute, étincelles), vers public/assets/effects/flame.
 * Images fournies déjà détourées : le voile et les points isolés presque transparents sont retirés.
 *
 * Usage : pnpm --filter @epicademie/web assets:flame
 */
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { contentBox, splitSheet, type Rgba } from './image.ts';

const WEB = fileURLToPath(new URL('../../', import.meta.url));
const SRC = join(WEB, 'assets-src/originals/effects/flame');
const OUT = join(WEB, 'public/assets/effects/flame');

/** En dessous de cette opacité, un pixel est un résidu de détourage. */
const MIN_ALPHA = 40;
/** Couches de la planche, dans l'ordre de lecture, et plus grand côté final (px). */
const LAYERS = [
  ['grande', 512],
  ['coeur', 384],
  ['volute', 320],
  ['etincelles', 256],
] as const;

async function load(name: string): Promise<Rgba> {
  const file = join(SRC, `${name}.png`);
  const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let i = 3; i < data.length; i += 4) if ((data[i] ?? 0) < MIN_ALPHA) data[i] = 0;
  return { data, width: info.width, height: info.height };
}

/** Recadre au contenu, réduit au plus grand côté `side` et écrit en WebP. */
async function save(img: Rgba, name: string, side: number): Promise<void> {
  const box = contentBox(img);
  if (!box) throw new Error(`${name} : image vide`);
  const info = await sharp(img.data, { raw: { width: img.width, height: img.height, channels: 4 } })
    .extract(box)
    .resize(side, side, { fit: 'inside' })
    .webp({ quality: 86, alphaQuality: 100, effort: 6 })
    .toFile(join(OUT, `${name}.webp`));
  console.log(`✓ ${name}.webp ${info.width}×${info.height}, ${Math.round(info.size / 1024)} Ko`);
}

mkdirSync(OUT, { recursive: true });
await save(await load('flamme-complete'), 'complete', 512);
const cells = splitSheet(await load('flamme-planche-couches'), 2, 2);
for (const [i, [name, side]] of LAYERS.entries()) {
  const cell = cells[i];
  if (!cell) throw new Error(`case ${i + 1} vide (${name})`);
  await save(cell, name, side);
}
