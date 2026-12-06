/**
 * Sprites du mode Combat : bandes d'animation alignées (une ligne) à partir des planches fournies par le client
 * (grilles de cases irrégulières, personnage tourné vers la droite), planches de contrôle et têtes.
 *
 *   pnpm --filter @epicademie/web assets:combat [héros ...]
 *
 * Pour chaque planche :
 *  1. les formes (composantes d'opacité reliées) sont détectées ; les débris (étiquettes, poussières) sont ignorés ;
 *  2. chaque forme est rattachée à sa case de la grille nominale (par son centre) ; la plus grande est le corps ;
 *  3. toutes les images d'une animation sont posées dans un cadre de MÊME taille, pieds sur la même ligne (bas du
 *     corps) et corps sur le même axe vertical (centre de gravité du corps) : le personnage n'est jamais coupé ;
 *  4. l'échelle est commune à toutes les animations d'un personnage (taille debout de l'attente = STAND_HEIGHT) ;
 *  5. la bande (.webp), ses dimensions (src/design/combat-sprites.generated.ts) et une planche de contrôle
 *     (assets-src/controle/combat/<perso>-<anim>.png : ligne verte = pieds, trait rose = axe) sont écrits.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { COMBAT_JOBS, type CombatJob, type CombatSheet } from './combat-jobs.ts';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const PUBLIC = join(ROOT, 'public/assets/combat');
const CONTROL = join(ROOT, 'assets-src/controle/combat');
const GENERATED = join(ROOT, 'src/design/combat-sprites.generated.ts');

/** Hauteur, en pixels de la bande finale, d'un personnage debout (attente). */
export const STAND_HEIGHT = 360;
/** Opacité à partir de laquelle un pixel compte comme « solide » (contour). */
const SOLID = 110;
/** Une forme plus petite que cette part de la plus grande de la planche est un débris. */
const DEBRIS = 0.006;
/** Marge (pixels source) autour du personnage dans le cadre. */
const PAD = 8;

interface Rgba {
  data: Buffer;
  width: number;
  height: number;
}
interface Shape {
  id: number;
  area: number;
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
  /** Somme des x pondérée par l'opacité (centre de gravité). */
  sumX: number;
  sumA: number;
}
export interface Frame {
  shapes: Shape[];
  body: Shape;
  /** Boîte de tout ce qui appartient à l'image (corps + effets). */
  box: { left: number; top: number; right: number; bottom: number };
  axis: number;
  feet: number;
}

async function load(file: string): Promise<Rgba> {
  const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  return { data, width: info.width, height: info.height };
}

/** Formes d'opacité reliées (8 voisins) ; `labels[p]` = indice de forme (-1 : vide). */
export function findShapes(img: Rgba): { shapes: Shape[]; labels: Int32Array } {
  const { width: w, height: h, data } = img;
  const labels = new Int32Array(w * h).fill(-1);
  const shapes: Shape[] = [];
  const stack: number[] = [];
  const solid = (p: number) => (data[p * 4 + 3] ?? 0) >= SOLID;
  for (let start = 0; start < w * h; start++) {
    if (labels[start] !== -1 || !solid(start)) continue;
    const s: Shape = { id: shapes.length, area: 0, minX: w, minY: h, maxX: 0, maxY: 0, sumX: 0, sumA: 0 };
    labels[start] = s.id;
    stack.push(start);
    while (stack.length) {
      const p = stack.pop() ?? 0;
      const x = p % w;
      const y = (p - x) / w;
      const a = data[p * 4 + 3] ?? 0;
      s.area++;
      s.sumX += x * a;
      s.sumA += a;
      if (x < s.minX) s.minX = x;
      if (x > s.maxX) s.maxX = x;
      if (y < s.minY) s.minY = y;
      if (y > s.maxY) s.maxY = y;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const nx = x + dx;
          const ny = y + dy;
          if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
          const q = ny * w + nx;
          if (labels[q] === -1 && solid(q)) {
            labels[q] = s.id;
            stack.push(q);
          }
        }
      }
    }
    shapes.push(s);
  }
  return { shapes, labels };
}

/** Rattache les formes (hors débris) aux cases de la grille nominale, dans l'ordre de lecture. */
export function groupByCell(shapes: Shape[], width: number, height: number, cols: number, rows: number): Shape[][] {
  const biggest = Math.max(...shapes.map((s) => s.area));
  const kept = shapes.filter((s) => s.area >= biggest * DEBRIS);
  const cells: Shape[][] = Array.from({ length: cols * rows }, () => []);
  for (const s of kept) {
    const cx = (s.minX + s.maxX) / 2;
    const cy = (s.minY + s.maxY) / 2;
    const c = Math.min(cols - 1, Math.floor((cx / width) * cols));
    const r = Math.min(rows - 1, Math.floor((cy / height) * rows));
    cells[r * cols + c]?.push(s);
  }
  return cells;
}

export function frameOf(shapes: Shape[]): Frame {
  const body = shapes.reduce((a, b) => (b.area > a.area ? b : a));
  const box = {
    left: Math.min(...shapes.map((s) => s.minX)),
    top: Math.min(...shapes.map((s) => s.minY)),
    right: Math.max(...shapes.map((s) => s.maxX)),
    bottom: Math.max(...shapes.map((s) => s.maxY)),
  };
  return { shapes, body, box, axis: body.sumX / body.sumA, feet: body.maxY };
}

const median = (xs: number[]) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)] ?? 0;

/** Cadre commun (pixels source) d'une animation : le plus grand écart autour de l'axe, du haut aux pieds. */
export function commonFrame(frames: Frame[]): { halfWidth: number; above: number; below: number } {
  return {
    halfWidth: Math.ceil(Math.max(...frames.map((f) => Math.max(f.axis - f.box.left, f.box.right - f.axis)))) + PAD,
    above: Math.max(...frames.map((f) => f.feet - f.box.top)) + PAD,
    // Les pieds sont toujours à PAD du bas du cadre (jamais plus) : toutes les animations posent sur le même sol.
    below: PAD,
  };
}

/**
 * Découpe une fenêtre de l'image source en ne gardant que les pixels de CETTE image de l'animation (ses formes,
 * élargies de 3 pixels pour garder le contour adouci) : un morceau du voisin qui déborde, un débris ou un voile de
 * détourage deviennent transparents.
 */
function cropFrame(
  img: Rgba,
  labels: Int32Array,
  ids: Set<number>,
  left: number,
  top: number,
  width: number,
  height: number,
): Buffer {
  const near = new Uint8Array(width * height);
  const at = (x: number, y: number) => {
    const sx = left + x;
    const sy = top + y;
    return sx < 0 || sy < 0 || sx >= img.width || sy >= img.height ? -1 : sy * img.width + sx;
  };
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const p = at(x, y);
      if (p >= 0 && ids.has(labels[p] ?? -1)) near[y * width + x] = 1;
    }
  for (let k = 0; k < 3; k++) {
    const next = near.slice();
    for (let y = 1; y < height - 1; y++)
      for (let x = 1; x < width - 1; x++) {
        const q = y * width + x;
        if (!near[q] && (near[q - 1] || near[q + 1] || near[q - width] || near[q + width])) next[q] = 1;
      }
    near.set(next);
  }
  const out = Buffer.alloc(width * height * 4);
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const p = at(x, y);
      if (p < 0 || !near[y * width + x]) continue;
      img.data.copy(out, (y * width + x) * 4, p * 4, p * 4 + 4);
    }
  return out;
}

export interface Analysis {
  readonly img: Rgba;
  readonly frames: Frame[];
  readonly labels: Int32Array;
}

export async function analyse(file: string, sheet: CombatSheet): Promise<Analysis> {
  const img = await load(file);
  const { shapes, labels } = findShapes(img);
  const cells = groupByCell(shapes, img.width, img.height, sheet.cols, sheet.rows);
  const empty = cells.findIndex((c) => c.length === 0);
  if (empty >= 0) throw new Error(`${file} : case ${empty + 1} vide`);
  return { img, frames: cells.map(frameOf), labels };
}

export interface Strip {
  readonly frames: number;
  readonly width: number;
  readonly height: number;
}

async function controlSheet(
  strip: Buffer,
  frames: number,
  w: number,
  h: number,
  feetRow: number,
  dest: string,
): Promise<void> {
  const scale = Math.min(1, 2000 / (w * frames));
  const sw = Math.round(w * scale);
  const sh = Math.round(h * scale);
  const lines = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${sw * frames}" height="${sh}">` +
      `<line x1="0" x2="${sw * frames}" y1="${feetRow * scale}" y2="${feetRow * scale}" stroke="#2f2" stroke-width="1"/>` +
      Array.from(
        { length: frames },
        (_, i) =>
          `<line x1="${(i + 0.5) * sw}" x2="${(i + 0.5) * sw}" y1="0" y2="${sh}" stroke="#f4a" stroke-width="1"/>` +
          `<rect x="${i * sw}" y="0" width="${sw}" height="${sh}" fill="none" stroke="#fff" stroke-opacity=".25"/>`,
      ).join('') +
      `</svg>`,
  );
  mkdirSync(join(dest, '..'), { recursive: true });
  await sharp({ create: { width: sw * frames, height: sh, channels: 4, background: '#2a2640' } })
    .composite([
      {
        input: await sharp(strip, { raw: { width: w * frames, height: h, channels: 4 } })
          .resize(sw * frames, sh)
          .png()
          .toBuffer(),
      },
      { input: lines },
    ])
    .png()
    .toFile(dest);
}

/** Bande alignée d'une animation ; `stand` : hauteur source d'un personnage debout (échelle commune). */
export async function buildStrip(job: CombatJob, a: Analysis, stand: number): Promise<Strip & { scale: number }> {
  const { halfWidth, above, below } = commonFrame(a.frames);
  const cw = halfWidth * 2;
  const ch = above + below;
  const scale = STAND_HEIGHT / stand;
  const fw = Math.round(cw * scale);
  const fh = Math.round(ch * scale);
  const parts: Buffer[] = [];
  for (const f of a.frames) {
    const left = Math.round(f.axis) - halfWidth;
    const top = f.feet - above;
    parts.push(cropFrame(a.img, a.labels, new Set(f.shapes.map((x) => x.id)), left, top, cw, ch));
  }
  // Un seul rééchantillonnage pour toute la bande (pas de tremblement d'une image à l'autre).
  const raw = Buffer.alloc(cw * a.frames.length * ch * 4);
  parts.forEach((p, i) => {
    for (let y = 0; y < ch; y++) p.copy(raw, (y * cw * a.frames.length + i * cw) * 4, y * cw * 4, (y + 1) * cw * 4);
  });
  const out = join(PUBLIC, job.hero, `${job.anim}.webp`);
  mkdirSync(join(out, '..'), { recursive: true });
  const resized = await sharp(raw, { raw: { width: cw * a.frames.length, height: ch, channels: 4 } })
    .resize(fw * a.frames.length, fh, { kernel: 'lanczos3' })
    .raw()
    .toBuffer();
  await sharp(resized, { raw: { width: fw * a.frames.length, height: fh, channels: 4 } })
    .webp({ quality: 82, alphaQuality: 90, effort: 5 })
    .toFile(out);
  await controlSheet(
    resized,
    a.frames.length,
    fw,
    fh,
    Math.round(above * scale),
    join(CONTROL, `${job.hero}-${job.anim}.png`),
  );
  return { frames: a.frames.length, width: fw, height: fh, scale };
}

/** Têtes : un fichier par expression, sur un même cadre carré (même échelle pour les douze). */
export async function buildHeads(job: CombatJob, a: Analysis): Promise<number> {
  const names = job.heads ?? [];
  const side = Math.max(...a.frames.map((f) => Math.max(f.box.right - f.box.left, f.box.bottom - f.box.top))) + PAD * 2;
  for (const [i, f] of a.frames.entries()) {
    const cx = Math.round((f.box.left + f.box.right) / 2);
    const cy = Math.round((f.box.top + f.box.bottom) / 2);
    const ids = new Set(f.shapes.map((x) => x.id));
    const raw = cropFrame(a.img, a.labels, ids, cx - Math.round(side / 2), cy - Math.round(side / 2), side, side);
    const out = join(PUBLIC, job.hero, `head-${names[i] ?? i}.webp`);
    mkdirSync(join(out, '..'), { recursive: true });
    await sharp(raw, { raw: { width: side, height: side, channels: 4 } })
      .resize(320, 320)
      .webp({ quality: 85, alphaQuality: 90, effort: 5 })
      .toFile(out);
  }
  return a.frames.length;
}

async function main() {
  const only = new Set(process.argv.slice(2));
  const meta: Record<string, Strip & { scale: number }> = {};
  for (const hero of new Set(COMBAT_JOBS.map((j) => j.hero))) {
    if (only.size && !only.has(hero)) continue;
    const jobs = COMBAT_JOBS.filter((j) => j.hero === hero);
    const analysed = new Map<CombatJob, Analysis>();
    for (const j of jobs) analysed.set(j, await analyse(j.file, j.sheet));
    // Taille debout : hauteur médiane du corps dans la planche d'attente.
    const idle = jobs.find((j) => j.anim === 'attente');
    const idleFrames = idle ? (analysed.get(idle)?.frames ?? []) : [];
    const stand = median(idleFrames.map((f) => f.body.maxY - f.body.minY + 1)) || 1;
    console.log(`${hero} : taille debout ${stand}px source`);
    for (const j of jobs) {
      const a = analysed.get(j);
      if (!a) continue;
      if (j.heads) {
        console.log(`  ${j.anim} : ${await buildHeads(j, a)} têtes`);
        continue;
      }
      // Échelle propre à la planche si elle n'a pas la même résolution que l'attente (ex. le tir en 1774 px).
      const ratio = j.sheet.resolution ?? 1;
      const s = await buildStrip(j, a, stand * ratio);
      meta[`${hero}/${j.anim}`] = s;
      console.log(`  ${j.anim} : ${s.frames} images de ${s.width}×${s.height}`);
    }
  }
  if (!only.size) {
    const body = Object.entries(meta)
      .map(([k, v]) => `  '${k}': { frames: ${v.frames}, width: ${v.width}, height: ${v.height} },`)
      .join('\n');
    writeFileSync(
      GENERATED,
      `// Fichier généré par scripts/assets/combat-sprites.ts (pnpm --filter @epicademie/web assets:combat) : ne pas modifier.\n\n` +
        `/** Hauteur, en pixels de la bande, d'un personnage debout : sert d'échelle commune à toutes les animations. */\n` +
        `export const STAND_HEIGHT = ${STAND_HEIGHT};\n\n` +
        `/** Bandes d'animation de combat (une ligne, images de même taille, pieds au bas du cadre, corps sur l'axe central). */\n` +
        `export const COMBAT_STRIPS: Readonly<Record<string, { frames: number; width: number; height: number }>> = {\n${body}\n};\n`,
    );
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
