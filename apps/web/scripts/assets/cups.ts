/**
 * Coupes (bronze, argent, or, diamant) à partir de la planche du client, déjà transparente :
 * les quatre coupes sur une ligne, dans l'ordre de `BOSS_MEDALS`.
 *
 *   pnpm --filter @epicademie/web assets:cups
 *
 * Chaque coupe est séparée de ses voisines par des colonnes vides ; le voile quasi transparent du
 * détourage est retiré, puis les quatre sont posées sur un même canevas carré, à la même échelle,
 * alignées par le bas (le diamant dépasse au-dessus) et centrées horizontalement.
 */
import { mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { CUP_IMAGES } from '../../src/design/cups.ts';
import { contentBox, type Rgba } from './image.ts';
import { clean, crop } from './sprites.ts';

const SHEET = fileURLToPath(new URL('../../assets-src/originals/rewards/cups/planche-coupes.png', import.meta.url));
const PUBLIC = fileURLToPath(new URL('../../public/assets/', import.meta.url));
/** Pixels plus transparents que cela : voile de détourage, retirés. */
const MIN_ALPHA = 40;
/** Une suite de colonnes plus étroite que cela est une poussière, pas une coupe. */
const MIN_WIDTH = 50;
/** Côté de l'image servie (px) : quatre fois le plus grand affichage courant (64 px). */
const SIDE = 256;
/** Marge autour de la plus grande coupe, en part du canevas. */
const MARGIN = 0.02;

/** Suites de colonnes contenant au moins un pixel opaque : une par coupe. */
function columns(img: Rgba): { readonly left: number; readonly width: number }[] {
  const runs: { left: number; width: number }[] = [];
  let start = -1;
  for (let x = 0; x <= img.width; x++) {
    let filled = false;
    for (let y = 0; x < img.width && !filled && y < img.height; y++)
      filled = (img.data[(y * img.width + x) * 4 + 3] ?? 0) >= 128;
    if (filled && start < 0) start = x;
    if (!filled && start >= 0) {
      if (x - start >= MIN_WIDTH) runs.push({ left: start, width: x - start });
      start = -1;
    }
  }
  return runs;
}

export async function cutCups(): Promise<string[]> {
  const { data, info } = await sharp(SHEET).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const board = clean({ data, width: info.width, height: info.height }, MIN_ALPHA);
  const runs = columns(board);
  if (runs.length !== CUP_IMAGES.length) throw new Error(`${runs.length} coupes trouvées`);
  const parts = runs.map(({ left, width }) => {
    // Quelques colonnes de part et d'autre : le bord adouci du contour est gardé.
    const slice = crop(board, { left: left - 2, top: 0, width: width + 4, height: board.height });
    const box = contentBox(slice, 0);
    if (!box) throw new Error('coupe vide');
    return crop(slice, box);
  });
  const frame = Math.round(Math.max(...parts.map((p) => Math.max(p.width, p.height))) / (1 - 2 * MARGIN));
  const bottom = Math.round(frame * MARGIN);
  const written: string[] = [];
  for (const [i, target] of CUP_IMAGES.entries()) {
    const img = parts[i];
    if (!img) throw new Error(`coupe ${target.tier} absente`);
    const canvas = Buffer.alloc(frame * frame * 4);
    const left = Math.floor((frame - img.width) / 2);
    const top = frame - bottom - img.height;
    for (let y = 0; y < img.height; y++) {
      canvas.set(img.data.subarray(y * img.width * 4, (y + 1) * img.width * 4), ((top + y) * frame + left) * 4);
    }
    const dest = join(PUBLIC, target.file);
    mkdirSync(dirname(dest), { recursive: true });
    await sharp(canvas, { raw: { width: frame, height: frame, channels: 4 } })
      .resize(SIDE, SIDE)
      .webp({ quality: 90, alphaQuality: 100, effort: 6 })
      .toFile(dest);
    written.push(dest);
  }
  return written;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  for (const f of await cutCups()) console.log(`✓ ${f}`);
}
