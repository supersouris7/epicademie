/**
 * Flamme du feu de la semaine : tire de l'image plate fournie par le client
 * (assets-src/originals/effects/flame/flamme-plate.png) la version servie par l'application, recadrée au
 * contenu pour que la flamme soit centrée. Image fournie déjà détourée : le voile et les points isolés
 * presque transparents sont retirés.
 *
 * Usage : pnpm --filter @epicademie/web assets:flame
 */
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { contentBox } from './image.ts';

const WEB = fileURLToPath(new URL('../../', import.meta.url));
const SRC = join(WEB, 'assets-src/originals/effects/flame/flamme-plate.png');
const OUT = join(WEB, 'public/assets/effects/flame');

/** En dessous de cette opacité, un pixel est un résidu de détourage. */
const MIN_ALPHA = 40;
/** Plus grand côté final (px) : assez pour l'animation d'ouverture en plein écran. */
const SIDE = 512;

const { data, info } = await sharp(SRC).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
for (let i = 3; i < data.length; i += 4) if ((data[i] ?? 0) < MIN_ALPHA) data[i] = 0;
const box = contentBox({ data, width: info.width, height: info.height });
if (!box) throw new Error('flamme : image vide');
mkdirSync(OUT, { recursive: true });
const out = await sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } })
  .extract(box)
  .resize(SIDE, SIDE, { fit: 'inside' })
  .webp({ quality: 86, alphaQuality: 100, effort: 6 })
  .toFile(join(OUT, 'plate.webp'));
console.log(`✓ plate.webp ${out.width}×${out.height}, ${Math.round(out.size / 1024)} Ko`);
