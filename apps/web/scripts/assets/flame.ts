/**
 * Flamme de la série de feu : découpe la planche fournie par le client (4 colonnes × 2 lignes, déjà
 * détourée, assets-src/originals/effects/flame/flamme-sprites-4x2.png) en une bande de 8 images carrées,
 * dans l'ordre de lecture. Les images sont recalées sur leur base (milieu et bas) : sans cela, la flamme
 * tremblerait d'une image à l'autre.
 *
 * Usage : pnpm --filter @epicademie/web assets:flame
 */
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { splitSheet, type Rgba } from './image.ts';

const WEB = fileURLToPath(new URL('../../', import.meta.url));
const SRC = join(WEB, 'assets-src/originals/effects/flame/flamme-sprites-4x2.png');
const OUT = join(WEB, 'public/assets/effects/flame');

const COLS = 4;
const ROWS = 2;
/** En dessous de cette opacité, un pixel est un résidu de détourage (points rouges du contour). */
const MIN_ALPHA = 64;
/** Part basse de la flamme (sa base, presque immobile) qui donne son milieu. */
const BASE = 0.2;
/** Marge autour de la plus grande image : une image ne déborde jamais sur sa voisine. */
const MARGIN = 1.04;
/** Côté d'une image de la bande (px) : net en plein écran, bande légère. */
const SIDE = 384;

/** Milieu horizontal de la base d'une image recadrée sur son contenu. */
function baseCenter({ data, width, height }: Rgba): number {
  let min = width;
  let max = 0;
  for (let y = Math.floor(height * (1 - BASE)); y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (!data[(y * width + x) * 4 + 3]) continue;
      min = Math.min(min, x);
      max = Math.max(max, x);
    }
  }
  return (min + max + 1) / 2;
}

const { data, info } = await sharp(SRC).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
for (let i = 3; i < data.length; i += 4) if ((data[i] ?? 0) < MIN_ALPHA) data[i] = 0;
const frames = splitSheet({ data, width: info.width, height: info.height }, COLS, ROWS).map((frame, i) => {
  if (!frame) throw new Error(`flamme : image ${i + 1} vide`);
  return { ...frame, center: Math.round(baseCenter(frame)) };
});

const tallest = Math.max(...frames.map((f) => f.height));
const widest = 2 * Math.max(...frames.map((f) => Math.max(f.center, f.width - f.center)));
const cell = Math.ceil(Math.max(tallest, widest) * MARGIN);
/** Ligne de base commune : la plus grande image est centrée dans son carré. */
const floor = Math.round((cell + tallest) / 2);

const resized = await Promise.all(
  frames.map(async (f) => {
    const square = await sharp({
      create: { width: cell, height: cell, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
    })
      .composite([
        {
          input: Buffer.from(f.data),
          raw: { width: f.width, height: f.height, channels: 4 },
          left: Math.round(cell / 2) - f.center,
          top: floor - f.height,
        },
      ])
      .png()
      .toBuffer();
    return sharp(square).resize(SIDE, SIDE).png().toBuffer();
  }),
);

mkdirSync(OUT, { recursive: true });
const out = await sharp({
  create: { width: SIDE * frames.length, height: SIDE, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
})
  .composite(resized.map((input, i) => ({ input, left: i * SIDE, top: 0 })))
  .webp({ quality: 82, alphaQuality: 90, effort: 6 })
  .toFile(join(OUT, 'strip.webp'));
console.log(`✓ strip.webp ${out.width}×${out.height}, ${Math.round(out.size / 1024)} Ko`);
