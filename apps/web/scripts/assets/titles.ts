/**
 * Titres en ceinture (planches du client du 01/12/2026) :
 *
 * - `ceintures-et-emblemes-classe.png` (1536×1024) : ligne 1 = 3 ceintures (base, bronze, argent),
 *   ligne 2 = 2 ceintures (or, diamant), ligne 3 = 4 emblèmes de titre de classe (sifflet, coupe,
 *   livre et toque, couronne). Fond sombre gardé, aucun détourage : découpe en cases rectangulaires
 *   (contenu recadré au plus près dans sa case). Chaque ceinture est remise à l'échelle sur son
 *   emplacement rond puis centrée dans le cadre commun `BELT_BOX` (comme les contours d'avatar).
 * - `insignes-matieres-7x4.png` (948×1659, fond transparent) : 28 insignes de matière,
 *   7 lignes (maths, français, anglais, espagnol, sciences, histoire, géographie) × 4 colonnes
 *   (bronze, argent, or, diamant), centrés tels quels dans un carré commun. Les matières sans
 *   insigne dans la planche ont un insigne générique : la toque de l'emblème « Maître », posée sur
 *   l'anneau de la matière maths au même palier.
 *
 *   pnpm --filter @epicademie/web assets:titles
 */
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { BOSS_MEDALS, SUBJECT_IDS, type BossMedal } from '@epicademie/shared';
import { BELT_BOX, hasInsignia, INSIGNIA_BOX, INSIGNIA_ROW } from '../../src/design/titles.ts';
import { contentBox, gridCells, type Box, type Rgba } from './image.ts';
import { crop } from './sprites.ts';

const SRC = fileURLToPath(new URL('../../assets-src/originals/rewards/titles/', import.meta.url));
const OUT = fileURLToPath(new URL('../../public/assets/rewards/titles/', import.meta.url));
const BELTS_SHEET = 'ceintures-et-emblemes-classe.png';
const INSIGNES_SHEET = 'insignes-matieres-7x4.png';

/** Marge autour du contenu d'une case, en pixels de la planche. */
const MARGIN = 4;
/** Opacité minimale d'un pixel de l'emplacement rond. */
const SLOT_ALPHA = 200;

async function load(file: string): Promise<Rgba> {
  const { data, info } = await sharp(join(SRC, file)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  return { data, width: info.width, height: info.height };
}

/**
 * Boîte de l'emplacement rond d'une ceinture : la plus grande forme sombre et violette (le fond
 * de l'emplacement), supposée ronde et centrée.
 */
function slotBox(img: Rgba): Box {
  const { width: w, height: h, data } = img;
  const isSlot = (p: number) => {
    const r = data[p * 4] ?? 0;
    const g = data[p * 4 + 1] ?? 0;
    const b = data[p * 4 + 2] ?? 0;
    // Fond violet sombre de l'emplacement (ni le liséré noir, ni la sangle bleu nuit).
    return (data[p * 4 + 3] ?? 0) >= SLOT_ALPHA && b > r + 15 && g <= r + 8 && r + g + b < 240;
  };
  const label = new Int32Array(w * h).fill(-1);
  const stack: number[] = [];
  let bestSize = 0;
  let bestBox: Box | null = null;
  for (let start = 0; start < w * h; start++) {
    if (label[start] !== -1 || !isSlot(start)) continue;
    const id = start;
    let size = 0;
    let [minX, minY, maxX, maxY] = [w, h, 0, 0];
    label[start] = id;
    stack.push(start);
    while (stack.length) {
      const p = stack.pop() ?? 0;
      size++;
      const x = p % w;
      const y = (p - x) / w;
      [minX, minY] = [Math.min(minX, x), Math.min(minY, y)];
      [maxX, maxY] = [Math.max(maxX, x), Math.max(maxY, y)];
      for (const q of [x > 0 ? p - 1 : -1, x < w - 1 ? p + 1 : -1, p - w, p + w]) {
        if (q >= 0 && q < w * h && label[q] === -1 && isSlot(q)) {
          label[q] = id;
          stack.push(q);
        }
      }
    }
    const box: Box = { left: minX, top: minY, width: maxX - minX + 1, height: maxY - minY + 1 };
    // L'emplacement rond est la plus grande forme sombre et violette à peu près ronde.
    if (Math.abs(box.width - box.height) > Math.max(box.width, box.height) * 0.15) continue;
    if (size > bestSize) {
      bestSize = size;
      bestBox = box;
    }
  }
  if (!bestBox) throw new Error('emplacement rond introuvable');
  return bestBox;
}

/** Contenu d'une case recadré au plus près, avec marge (coordonnées de la planche). */
function tight(img: Rgba, cell: Box): Rgba {
  const inner = contentBox(crop(img, cell), 16);
  if (!inner) throw new Error(`case vide ${JSON.stringify(cell)}`);
  const box: Box = {
    left: cell.left + inner.left,
    top: cell.top + inner.top,
    width: inner.width,
    height: inner.height,
  };
  // La case est rognée de 2 px : un voisin ne déborde jamais dans la découpe.
  const wide: Box = {
    left: Math.max(cell.left + 2, box.left - MARGIN),
    top: Math.max(cell.top + 2, box.top - MARGIN),
    width:
      Math.min(cell.left + cell.width - 2, box.left + box.width + MARGIN) - Math.max(cell.left + 2, box.left - MARGIN),
    height:
      Math.min(cell.top + cell.height - 2, box.top + box.height + MARGIN) - Math.max(cell.top + 2, box.top - MARGIN),
  };
  return crop(img, wide);
}

async function write(img: Rgba, name: string): Promise<string> {
  await sharp(img.data, { raw: { width: img.width, height: img.height, channels: 4 } })
    .webp({ quality: 90, alphaQuality: 100, effort: 6 })
    .toFile(join(OUT, `${name}.webp`));
  return name;
}

/** Ceinture remise à l'échelle sur son emplacement rond, centrée dans le cadre commun. */
async function placeBelt(img: Rgba, name: string): Promise<string> {
  const slot = slotBox(img);
  const scale = BELT_BOX.slot / ((slot.width + slot.height) / 2);
  const width = Math.round(img.width * scale);
  const height = Math.round(img.height * scale);
  const body = await sharp(img.data, { raw: { width: img.width, height: img.height, channels: 4 } })
    .resize(width, height, { fit: 'fill' })
    .png()
    .toBuffer();
  const left = Math.round(BELT_BOX.width / 2 - (slot.left + slot.width / 2) * scale);
  const top = Math.round(BELT_BOX.height / 2 - (slot.top + slot.height / 2) * scale);
  if (left < 2 || top < 2 || left + width > BELT_BOX.width - 2 || top + height > BELT_BOX.height - 2) {
    throw new Error(`${name} dépasse de son cadre : ${left},${top} ${width}×${height}`);
  }
  const canvas = { width: BELT_BOX.width, height: BELT_BOX.height, channels: 4 as const };
  await sharp({ create: { ...canvas, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite([{ input: body, left, top }])
    .webp({ quality: 90, alphaQuality: 100, effort: 6 })
    .toFile(join(OUT, `${name}.webp`));
  return name;
}

/** Insigne centré tel quel dans le carré commun. */
function normalizeInsignia(img: Rgba, name: string): Rgba {
  const left = Math.round((INSIGNIA_BOX - img.width) / 2);
  const top = Math.round((INSIGNIA_BOX - img.height) / 2);
  if (left < 0 || top < 0) throw new Error(`${name} plus grand que le cadre : ${img.width}×${img.height}`);
  const data = Buffer.alloc(INSIGNIA_BOX * INSIGNIA_BOX * 4);
  for (let y = 0; y < img.height; y++) {
    const s = y * img.width * 4;
    const d = ((top + y) * INSIGNIA_BOX + left) * 4;
    Buffer.from(img.data.buffer, img.data.byteOffset + s, img.width * 4).copy(data, d);
  }
  return { data, width: INSIGNIA_BOX, height: INSIGNIA_BOX };
}

/**
 * Toque de l'emblème « Maître » (ligne 3, case 3) : les formes pâles de la partie haute de la
 * case (ni l'arc du haut, qui touche le bord supérieur, ni les pages du livre en dessous),
 * élargies de 4 px pour garder le contour foncé.
 */
function extractToque(sheet: Rgba, cell: Box): Rgba {
  const inner = contentBox(crop(sheet, cell), 16);
  if (!inner) throw new Error('emblème Maître vide');
  // Coordonnées absolues dans la planche.
  const badge: Box = {
    left: cell.left + inner.left,
    top: cell.top + inner.top,
    width: inner.width,
    height: inner.height,
  };
  const { width: w, height: h, data } = sheet;
  const pale = (p: number) => {
    const r = data[p * 4] ?? 0;
    const g = data[p * 4 + 1] ?? 0;
    const b = data[p * 4 + 2] ?? 0;
    return (data[p * 4 + 3] ?? 0) > 200 && r > 222 && g > 188 && b > 135 && r - b < 115;
  };
  const y1 = Math.round(badge.top + badge.height * 0.62);
  const label = new Int32Array(w * h).fill(-1);
  const sizes: number[] = [];
  const boxes: Box[] = [];
  const stack: number[] = [];
  for (let sy = badge.top; sy < y1; sy++) {
    for (let sx = badge.left; sx < badge.left + badge.width; sx++) {
      const start = sy * w + sx;
      if (label[start] !== -1 || !pale(start)) continue;
      const id = sizes.length;
      let size = 0;
      let [a, b, c, d] = [w, h, -1, -1];
      label[start] = id;
      stack.push(start);
      while (stack.length) {
        const p = stack.pop() ?? 0;
        size++;
        const x = p % w;
        const y = (p - x) / w;
        [a, b] = [Math.min(a, x), Math.min(b, y)];
        [c, d] = [Math.max(c, x), Math.max(d, y)];
        for (const q of [x > 0 ? p - 1 : -1, x < w - 1 ? p + 1 : -1, p - w, p + w]) {
          if (q < 0 || q >= w * h || label[q] !== -1) continue;
          const qy = Math.floor(q / w);
          const qx = q % w;
          if (qy < badge.top || qy >= y1 || qx < badge.left || qx >= badge.left + badge.width) continue;
          if (pale(q)) {
            label[q] = id;
            stack.push(q);
          }
        }
      }
      sizes.push(size);
      boxes.push({ left: a, top: b, width: c - a + 1, height: d - b + 1 });
    }
  }
  const keep = new Set(
    boxes.flatMap((bx, i) =>
      (sizes[i] ?? 0) > 400 && bx.top > badge.top + 14 && bx.width < badge.width * 0.75 ? [i] : [],
    ),
  );
  if (keep.size === 0) throw new Error('toque introuvable dans l’emblème Maître');
  const out = Buffer.alloc(w * h * 4);
  for (let p = 0; p < w * h; p++) {
    if (!keep.has(label[p] ?? -1)) continue;
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const nx = (p % w) + dx;
        const ny = Math.floor(p / w) + dy;
        if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
        const q = (ny * w + nx) * 4;
        if ((data[q + 3] ?? 0) > 30) {
          out[q] = data[q] ?? 0;
          out[q + 1] = data[q + 1] ?? 0;
          out[q + 2] = data[q + 2] ?? 0;
          out[q + 3] = 255;
        }
      }
    }
  }
  const box = contentBox({ data: out, width: w, height: h }, 16);
  if (!box || box.width < badge.width * 0.3 || box.width > badge.width * 0.8) throw new Error('toque mal découpée');
  return crop({ data: out, width: w, height: h }, box);
}

/** Insigne générique d'un palier : anneau de la matière maths à ce palier, toque posée au centre. */
async function genericInsignia(ring: Rgba, toque: Rgba, name: string): Promise<string> {
  const scale = (INSIGNIA_BOX * 0.52) / toque.width;
  const tw = Math.round(toque.width * scale);
  const th = Math.round(toque.height * scale);
  const toqueBuf = await sharp(toque.data, { raw: { width: toque.width, height: toque.height, channels: 4 } })
    .resize(tw, th, { fit: 'fill' })
    .png()
    .toBuffer();
  await sharp(ring.data, { raw: { width: ring.width, height: ring.height, channels: 4 } })
    .png()
    .composite([{ input: toqueBuf, left: Math.round((ring.width - tw) / 2), top: Math.round((ring.height - th) / 2) }])
    .webp({ quality: 90, alphaQuality: 100, effort: 6 })
    .toFile(join(OUT, `${name}.webp`));
  return name;
}

/**
 * Ligne la plus vide entre `from` et `to` (pixels opaques) : frontière entre deux rangées
 * d'éléments qui se touchent presque.
 */
function rowValley(img: Rgba, from: number, to: number): number {
  const { width: w, data } = img;
  let bestY = from;
  let bestCount = Infinity;
  for (let y = from; y < Math.min(to, img.height); y++) {
    let count = 0;
    for (let x = 0; x < w; x++) if ((data[(y * w + x) * 4 + 3] ?? 0) > 200) count++;
    if (count < bestCount) {
      bestCount = count;
      bestY = y;
    }
  }
  return bestY;
}

export async function cutTitles(): Promise<string[]> {
  mkdirSync(OUT, { recursive: true });
  const written: string[] = [];

  // Planche des ceintures et emblèmes : 3 lignes (1 : 3 ceintures, 2 : 2 ceintures, 3 : 4 emblèmes),
  // séparées par la ligne la plus vide (les rangées se touchent presque).
  const beltsSheet = await load(BELTS_SHEET);
  const split12 = rowValley(beltsSheet, 250, 430);
  const split23 = rowValley(beltsSheet, split12 + 150, split12 + 330);
  const row = (top: number, bottom: number, cols: number): Box[] =>
    gridCells(beltsSheet.width, bottom - top, cols, 1).map((b) => ({ ...b, top }));
  const beltCells = [...row(0, split12, 3), ...row(split12, split23, 2)];
  const emblemCells = row(split23, beltsSheet.height, 4);
  const beltNames = ['base', ...BOSS_MEDALS] as const;
  if (beltCells.length !== beltNames.length) throw new Error('ceintures manquantes');
  for (const [i, cell] of beltCells.entries()) {
    written.push(await placeBelt(tight(beltsSheet, cell), `ceinture-${beltNames[i]}`));
  }
  for (const [i, cell] of emblemCells.entries()) {
    written.push(await write(tight(beltsSheet, cell), `embleme-${BOSS_MEDALS[i]}`));
  }
  const masterEmblem = emblemCells[2];
  if (!masterEmblem) throw new Error('emblème Maître manquant');
  const toque = extractToque(beltsSheet, masterEmblem);

  // Planche des insignes : 7 matières × 4 paliers, ordre de lecture.
  const insignes = await load(INSIGNES_SHEET);
  const cells = gridCells(insignes.width, insignes.height, 4, 7);
  const subjects = [...SUBJECT_IDS]
    .filter((s) => hasInsignia(s))
    .sort((a, b) => (INSIGNIA_ROW[a] ?? 0) - (INSIGNIA_ROW[b] ?? 0));
  if (subjects.length !== 7) throw new Error('les 7 matières de la planche ne sont pas toutes connues');
  const rings = new Map<BossMedal, Rgba>();
  for (const [r, subject] of subjects.entries()) {
    for (const [c, tier] of BOSS_MEDALS.entries()) {
      const cell = cells[r * 4 + c];
      if (!cell) throw new Error(`insigne ${subject} ${tier} hors planche`);
      const norm = normalizeInsignia(tight(insignes, cell), `insigne-${subject}-${tier}`);
      if (subject === 'maths') rings.set(tier, norm);
      await sharp(norm.data, { raw: { width: norm.width, height: norm.height, channels: 4 } })
        .webp({ quality: 90, alphaQuality: 100, effort: 6 })
        .toFile(join(OUT, `insigne-${subject}-${tier}.webp`));
      written.push(`insigne-${subject}-${tier}`);
    }
  }
  for (const tier of BOSS_MEDALS) {
    const ring = rings.get(tier);
    if (!ring) throw new Error(`anneau ${tier} manquant`);
    written.push(await genericInsignia(ring, toque, `insigne-generic-${tier}`));
  }
  return written.sort();
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  for (const name of await cutTitles()) console.log(`✓ ${name}.webp`);
}
