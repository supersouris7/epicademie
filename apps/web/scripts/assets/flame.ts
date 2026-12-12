/**
 * Flamme du feu de la semaine : découpe la planche fournie par le client
 * (assets-src/originals/effects/flame/flamme-planche-couches.png, 2×2 : grande flamme rouge, flamme
 * jaune intérieure, volute, étincelles) en quatre couches posées dans un même repère carré, plus
 * l'image complète (flamme-complete.png) qui sert de repère et d'image figée quand les animations
 * sont réduites. Les quatre couches ont exactement la même taille : elles se superposent telles
 * quelles (`absolute inset-0`) dans Flame.tsx.
 *
 * Usage : pnpm --filter @epicademie/web assets:flame
 */
import { mkdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import type { Rgba } from './image.ts';

/** Une image posée dans le repère (forme attendue par `sharp.composite`). */
interface Pose {
  readonly input: Buffer;
  readonly raw: { readonly width: number; readonly height: number; readonly channels: 3 | 4 };
  readonly left: number;
  readonly top: number;
}

const WEB = fileURLToPath(new URL('../../', import.meta.url));
const DIR = 'assets-src/originals/effects/flame';
const PLANCHE = join(WEB, DIR, 'flamme-planche-couches.png');
const COMPLETE = join(WEB, DIR, 'flamme-complete.png');
const OUT = join(WEB, 'public/assets/effects/flame');

/** En dessous de cette opacité, un pixel est un résidu de détourage. */
const MIN_ALPHA = 64;
/** Côté des images produites (px) : net en plein écran, fichiers légers. */
const SIDE = 512;
/** Marge autour de la flamme dans le repère commun (part de la hauteur de la flamme). */
const MARGIN = 0.14;

/** Boîte englobante des pixels opaques. */
function bounds({ data, width, height }: Rgba) {
  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if ((data[(y * width + x) * 4 + 3] ?? 0) < MIN_ALPHA) continue;
      minX = Math.min(minX, x);
      minY = Math.min(minY, y);
      maxX = Math.max(maxX, x);
      maxY = Math.max(maxY, y);
    }
  }
  if (maxX < 0) throw new Error('image vide');
  return { minX, minY, maxX, maxY };
}

async function load(path: string): Promise<Rgba> {
  const { data, info } = await sharp(path).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let i = 3; i < data.length; i += 4) if ((data[i] ?? 0) < MIN_ALPHA) data[i] = 0;
  return { data, width: info.width, height: info.height };
}

/** Extrait un rectangle d'un tampon RGBA. */
function crop(img: Rgba, left: number, top: number, width: number, height: number): Rgba {
  const src = Buffer.isBuffer(img.data) ? img.data : Buffer.from(img.data);
  const data = Buffer.alloc(width * height * 4);
  for (let y = 0; y < height; y++) {
    src.copy(data, y * width * 4, ((top + y) * img.width + left) * 4, ((top + y) * img.width + left + width) * 4);
  }
  return { data, width, height };
}

/** Ramène une image à sa boîte englobante opaque. */
function trim(img: Rgba): Rgba {
  const b = bounds(img);
  return crop(img, b.minX, b.minY, b.maxX - b.minX + 1, b.maxY - b.minY + 1);
}

const complete = trim(await load(COMPLETE));
const cw = complete.width;
const ch = complete.height;

/** Repère commun carré : la flamme complète y est posée avec `MARGIN` tout autour. */
const cell = Math.ceil(ch * (1 + 2 * MARGIN));
const originX = Math.round((cell - cw) / 2);
const originY = Math.round(cell - ch * (1 + MARGIN));
/** Centre horizontal et bas de la flamme dans le repère. */
const baseX = originX + cw / 2;
const baseY = originY + ch;

/** Pose une couche dans le repère : son bas à `bottom`, son milieu à `centerX`. */
const place = (layer: Rgba, centerX: number, bottom: number): Pose => ({
  input: Buffer.isBuffer(layer.data) ? layer.data : Buffer.from(layer.data),
  raw: { width: layer.width, height: layer.height, channels: 4 },
  left: Math.round(centerX - layer.width / 2),
  top: Math.round(bottom - layer.height),
});

const planche = await load(PLANCHE);
const half = Math.floor(planche.width / 2);
const rouge = trim(crop(planche, 0, 0, half, half));
const jaune = trim(crop(planche, half, 0, half, half));
const volute = trim(crop(planche, 0, half, half, half));
const etincelles = trim(crop(planche, half, half, half, half));

/**
 * Pose des couches dans le repère : les deux flammes sur la base (centrées), la volute qui flotte
 * au milieu de la flamme (un peu à gauche), les étincelles en haut à droite — elles montent ensuite
 * dans l'animation (Flame.tsx).
 */
const noms = ['couche-rouge', 'couche-jaune', 'couche-volute', 'couche-etincelles'] as const;
const poses: Record<(typeof noms)[number], Pose> = {
  'couche-rouge': place(rouge, baseX, baseY),
  'couche-jaune': place(jaune, baseX, baseY),
  'couche-volute': place(volute, baseX - cw * 0.08, baseY - ch * 0.42),
  'couche-etincelles': place(etincelles, baseX + cw * 0.22, baseY - ch * 0.52),
};

/** Aplatit une couche dans le repère puis produit le webp cadré. */
async function render(name: string, op: Pose): Promise<void> {
  const cellPng = await sharp({
    create: { width: cell, height: cell, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
  })
    .composite([op])
    .png()
    .toBuffer();
  const out = await sharp(cellPng).resize(SIDE, SIDE).webp({ quality: 82, alphaQuality: 90, effort: 6 }).toBuffer();
  await sharp(out).toFile(join(OUT, `${name}.webp`));
  console.log(`✓ ${name}.webp ${SIDE}px, ${Math.round(out.length / 1024)} Ko`);
}

mkdirSync(OUT, { recursive: true });
rmSync(join(OUT, 'strip.webp'), { force: true });
for (const name of noms) await render(name, poses[name]);
await render('complete', place(complete, baseX, baseY));
