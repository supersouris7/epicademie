/**
 * Poses de combat : import des planches d'un personnage (ou d'un dossier de PNG, une image par pose).
 *
 *   pnpm --filter @epicademie/web assets:poses [<dossier d'un personnage> …]
 *
 * Sans argument : tous les personnages qui ont `poses.png` / `visages.png` dans `assets-src/originals/characters/<id>/`
 * (ou `bosses/<id>/`), et tous les dossiers `assets-src/poses/<id>/` (un PNG par pose : pose-attente.png, pose-attaque.png,
 * geste-pouce.png…). Les images d'un dossier complètent ou remplacent celles de la planche.
 *
 * Planches (voir docs/ASSETS-CHATGPT.md, « Poses de combat ») :
 *  - `poses.png`, 1024×1536, grille 4×4 : 1 garde, 2 course, 3 attaque, 4 touché, 5 bouclier, 6 victoire, 7 K.-O.,
 *    puis les gestes 8 salue, 9 pouce levé, 10 montre du doigt, 11 réfléchit, 12 bras croisés, 13 hausse les épaules,
 *    14 tient un coffre, 15 lit un livre, 16 explique ;
 *  - `visages.png`, 1536×1024, grille 4×3 : joie, rire, enthousiaste, confiant, déterminé, clin d'œil, surprise,
 *    réflexion, affection, colère, triste, étourdi.
 * Personnage entier, même échelle, pieds sur la même ligne, tourné vers la droite, fond transparent (ou fond sombre en dégradé doux :
 * une planche sans transparence est détourée automatiquement, voir `cutBackdrop` dans image.ts).
 *
 * Le script recadre et aligne :
 *  1. les formes (composantes d'opacité reliées) sont détectées, les débris ignorés ; chaque forme va dans la case de la
 *     grille où se trouve son centre ; la plus grande d'une case est le corps ;
 *  2. pieds = bas du corps, axe = centre de gravité du corps ;
 *  3. toutes les poses du personnage sont posées dans un cadre commun (le plus grand), pieds au bas, corps sur l'axe
 *     central : rien n'est coupé ;
 *  4. échelle : la hauteur du corps debout (garde) devient STAND_HEIGHT pixels ;
 *  5. sorties : `public/assets/combat/<id>/<pose>.webp` (et `head-<expression>.webp` pour les visages),
 *     `src/design/combat-poses.generated.ts` (tailles, poses et visages livrés) et une planche de contrôle
 *     `assets-src/controle/combat/<id>-poses.png` (ligne verte = pieds, trait rose = axe).
 */
import { existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { cutBackdrop, hasAlpha } from './image.ts';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const SOURCES = join(ROOT, 'assets-src/poses');
const ORIGINALS = join(ROOT, 'assets-src/originals');
const PUBLIC = join(ROOT, 'public/assets/combat');
const CONTROL = join(ROOT, 'assets-src/controle/combat');
const GENERATED = join(ROOT, 'src/design/combat-poses.generated.ts');

/** Hauteur, en pixels, d'un personnage debout (pose d'attente) dans les images produites. */
export const STAND_HEIGHT = 360;
/** Opacité à partir de laquelle un pixel compte comme « solide » (contour). */
const SOLID = 110;
/** Une forme plus petite que cette part de la plus grande de l'image est un débris. */
const DEBRIS = 0.006;
/** Marge (pixels source) autour du personnage dans le cadre. */
const PAD = 8;

export interface Rgba {
  data: Buffer;
  width: number;
  height: number;
}
export interface Shape {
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
export interface Pose {
  readonly shapes: Shape[];
  readonly body: Shape;
  /** Boîte de tout ce qui appartient à la pose (corps + effets). */
  readonly box: { left: number; top: number; right: number; bottom: number };
  readonly axis: number;
  readonly feet: number;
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

/** Une pose : les formes qui comptent (sans débris), son corps, sa boîte, son axe et la ligne de ses pieds. */
export function poseOf(shapes: Shape[]): Pose {
  const biggest = Math.max(...shapes.map((s) => s.area));
  const kept = shapes.filter((s) => s.area >= biggest * DEBRIS);
  const body = kept.reduce((a, b) => (b.area > a.area ? b : a));
  const box = {
    left: Math.min(...kept.map((s) => s.minX)),
    top: Math.min(...kept.map((s) => s.minY)),
    right: Math.max(...kept.map((s) => s.maxX)),
    bottom: Math.max(...kept.map((s) => s.maxY)),
  };
  return { shapes: kept, body, box, axis: body.sumX / body.sumA, feet: body.maxY };
}

/** Cadre commun (pixels source) des poses d'un personnage : le plus grand écart autour de l'axe, du haut aux pieds. */
export function commonFrame(poses: readonly Pose[]): { halfWidth: number; above: number; below: number } {
  return {
    halfWidth: Math.ceil(Math.max(...poses.map((f) => Math.max(f.axis - f.box.left, f.box.right - f.axis)))) + PAD,
    above: Math.max(...poses.map((f) => f.feet - f.box.top)) + PAD,
    // Les pieds sont toujours à PAD du bas du cadre : toutes les poses posent sur le même sol.
    below: PAD,
  };
}

/**
 * Fenêtre de l'image source ne gardant que les pixels de la pose (ses formes, élargies de 3 pixels pour garder le
 * contour adouci) : débris et voile de détourage deviennent transparents.
 */
export function cropPose(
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

/** Noms des 16 cases de `poses.png`, dans l'ordre de lecture (la garde fixe l'échelle). */
export const SHEET_POSES = [
  'pose-attente',
  'pose-course',
  'pose-attaque',
  'pose-touche',
  'pose-bouclier',
  'pose-victoire',
  'pose-ko',
  'geste-salut',
  'geste-pouce',
  'geste-pointe',
  'geste-reflechit',
  'geste-bras',
  'geste-haussement',
  'geste-coffre',
  'geste-livre',
  'geste-explique',
] as const;

/** Expressions des 12 cases de `visages.png`, dans l'ordre de lecture. */
export const SHEET_FACES = [
  'joie',
  'rire',
  'enthousiaste',
  'confiant',
  'determine',
  'clin-oeil',
  'surprise',
  'reflexion',
  'affection',
  'colere',
  'triste',
  'etourdi',
] as const;

/** Poses d'une planche en grille : les formes (hors débris) sont rattachées à la case où est leur centre. */
export function sliceSheet(
  shapes: readonly Shape[],
  width: number,
  height: number,
  cols: number,
  rows: number,
): Pose[] {
  const biggest = Math.max(...shapes.map((s) => s.area));
  const cells: Shape[][] = Array.from({ length: cols * rows }, () => []);
  for (const s of shapes) {
    if (s.area < biggest * DEBRIS) continue;
    const c = Math.min(cols - 1, Math.floor(((s.minX + s.maxX) / 2 / width) * cols));
    const r = Math.min(rows - 1, Math.floor(((s.minY + s.maxY) / 2 / height) * rows));
    cells[r * cols + c]?.push(s);
  }
  const empty = cells.findIndex((c) => c.length === 0);
  if (empty >= 0) throw new Error(`case ${empty + 1} vide (une image par case, fond transparent attendu)`);
  return cells.map((c) => poseOf(c));
}

interface Loaded {
  readonly name: string;
  readonly img: Rgba;
  readonly labels: Int32Array;
  readonly pose: Pose;
}

async function load(file: string): Promise<Loaded> {
  const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const img = { data, width: info.width, height: info.height };
  const { shapes, labels } = findShapes(img);
  if (shapes.length === 0) throw new Error(`${file} : image vide (fond transparent attendu)`);
  return { name: basename(file, '.png'), img, labels, pose: poseOf(shapes) };
}

export interface PoseSize {
  readonly width: number;
  readonly height: number;
  /** Largeur du corps debout (pose d'attente) : la partie « visible » du personnage, sans les marges transparentes. */
  readonly body: number;
}

async function loadSheet(
  file: string,
  cols: number,
  rows: number,
): Promise<{ img: Rgba; labels: Int32Array; poses: Pose[] }> {
  const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const raw = { data, width: info.width, height: info.height };
  // Planche à fond opaque (ChatGPT ne livre pas toujours de transparence) : détourage automatique.
  const img: Rgba = hasAlpha(raw) ? raw : cutBackdrop(raw, cols, rows);
  const { shapes, labels } = findShapes(img);
  if (shapes.length === 0) throw new Error(`${file} : image vide (fond transparent attendu)`);
  return { img, labels, poses: sliceSheet(shapes, img.width, img.height, cols, rows) };
}

/** Poses d'un personnage : la planche `poses.png` (si elle existe) puis les PNG individuels, qui la complètent ou la remplacent. */
async function collectPoses(dirs: readonly string[]): Promise<Loaded[]> {
  const byName = new Map<string, Loaded>();
  for (const dir of dirs) {
    const sheet = join(dir, 'poses.png');
    if (existsSync(sheet)) {
      const { img, labels, poses } = await loadSheet(sheet, 4, 4);
      poses.forEach((pose, i) => {
        const name = SHEET_POSES[i] ?? `pose-${i}`;
        byName.set(name, { name, img, labels, pose });
      });
    }
    // Les PNG d'`originals/` (images d'autres usages, ex. pose-idle.png) ne sont pas des poses de combat.
    const files = dir.startsWith(ORIGINALS)
      ? []
      : readdirSync(dir).filter((f) => /^(pose|geste)-[a-z0-9-]+\.png$/.test(f));
    for (const f of files) {
      const l = await load(join(dir, f));
      byName.set(l.name, l);
    }
  }
  return [...byName.values()].sort((a, b) => a.name.localeCompare(b.name));
}

/** Visages d'un personnage (`visages.png`, 4 × 3) : un cadre carré commun, un fichier `head-<expression>.webp` chacun. */
async function importFaces(id: string, dirs: readonly string[]): Promise<string[]> {
  const file = dirs.map((d) => join(d, 'visages.png')).find((f) => existsSync(f));
  if (!file) return [];
  const { img, labels, poses } = await loadSheet(file, 4, 3);
  const side = Math.max(...poses.map((f) => Math.max(f.box.right - f.box.left, f.box.bottom - f.box.top))) + PAD * 2;
  const out = join(PUBLIC, id);
  mkdirSync(out, { recursive: true });
  for (const [i, f] of poses.entries()) {
    const cx = Math.round((f.box.left + f.box.right) / 2);
    const cy = Math.round((f.box.top + f.box.bottom) / 2);
    const raw = cropPose(
      img,
      labels,
      new Set(f.shapes.map((x) => x.id)),
      cx - Math.round(side / 2),
      cy - Math.round(side / 2),
      side,
      side,
    );
    await sharp(raw, { raw: { width: side, height: side, channels: 4 } })
      .resize(320, 320)
      .webp({ quality: 78, alphaQuality: 80, effort: 6 })
      .toFile(join(out, `head-${SHEET_FACES[i]}.webp`));
  }
  return SHEET_FACES.map((e) => `head-${e}`);
}

/** Importe les planches et dossiers de poses d'un personnage ; renvoie la taille commune des images et les noms livrés. */
export async function importPoses(
  id: string,
  dirs: readonly string[],
): Promise<{ size: PoseSize; names: string[]; heads: string[] }> {
  const loaded = await collectPoses(dirs);
  const stand = loaded.find((l) => l.name === 'pose-attente')?.pose.body;
  if (!stand)
    throw new Error(
      `${id} : la garde (pose 1 de poses.png, ou pose-attente.png) est obligatoire : elle fixe l'échelle`,
    );
  const scale = STAND_HEIGHT / (stand.maxY - stand.minY + 1);
  const { halfWidth, above, below } = commonFrame(loaded.map((l) => l.pose));
  const [cw, ch] = [halfWidth * 2, above + below];
  const [fw, fh] = [Math.round(cw * scale), Math.round(ch * scale)];
  const out = join(PUBLIC, id);
  mkdirSync(out, { recursive: true });
  const resized: Buffer[] = [];
  for (const l of loaded) {
    const raw = cropPose(
      l.img,
      l.labels,
      new Set(l.pose.shapes.map((s) => s.id)),
      Math.round(l.pose.axis) - halfWidth,
      l.pose.feet - above,
      cw,
      ch,
    );
    const px = await sharp(raw, { raw: { width: cw, height: ch, channels: 4 } })
      .resize(fw, fh, { kernel: 'lanczos3' })
      .raw()
      .toBuffer();
    resized.push(px);
    await sharp(px, { raw: { width: fw, height: fh, channels: 4 } })
      .webp({ quality: 78, alphaQuality: 80, effort: 6 })
      .toFile(join(out, `${l.name}.webp`));
  }
  await controlSheet(id, resized, fw, fh, Math.round(above * scale));
  const heads = await importFaces(id, dirs);
  const body = Math.round((stand.maxX - stand.minX + 1) * scale);
  return { size: { width: fw, height: fh, body }, names: loaded.map((l) => l.name), heads };
}

/** Planche de contrôle : toutes les poses côte à côte, ligne verte = pieds, trait rose = axe. */
async function controlSheet(id: string, poses: readonly Buffer[], w: number, h: number, feetRow: number) {
  const n = poses.length;
  const scale = Math.min(1, 2400 / (w * n));
  const [sw, sh] = [Math.round(w * scale), Math.round(h * scale)];
  const lines = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${sw * n}" height="${sh}">` +
      `<line x1="0" x2="${sw * n}" y1="${feetRow * scale}" y2="${feetRow * scale}" stroke="#2f2" stroke-width="1"/>` +
      Array.from(
        { length: n },
        (_, i) =>
          `<line x1="${(i + 0.5) * sw}" x2="${(i + 0.5) * sw}" y1="0" y2="${sh}" stroke="#f4a" stroke-width="1"/>` +
          `<rect x="${i * sw}" y="0" width="${sw}" height="${sh}" fill="none" stroke="#fff" stroke-opacity=".25"/>`,
      ).join('') +
      `</svg>`,
  );
  const tiles = await Promise.all(
    poses.map(async (p, i) => ({
      input: await sharp(p, { raw: { width: w, height: h, channels: 4 } })
        .resize(sw, sh)
        .png()
        .toBuffer(),
      left: i * sw,
      top: 0,
    })),
  );
  mkdirSync(CONTROL, { recursive: true });
  await sharp({ create: { width: sw * n, height: sh, channels: 4, background: '#2a2640' } })
    .composite([...tiles, { input: lines }])
    .png()
    .toFile(join(CONTROL, `${id}-poses.png`));
}

/** Dossiers sources de chaque personnage : planches d'origine du client et dossiers de PNG individuels. */
function discover(): Map<string, string[]> {
  const found = new Map<string, string[]>();
  const add = (id: string, dir: string) => found.set(id, [...(found.get(id) ?? []), dir]);
  for (const group of ['characters', 'bosses']) {
    const root = join(ORIGINALS, group);
    if (!existsSync(root)) continue;
    for (const d of readdirSync(root, { withFileTypes: true }))
      if (
        d.isDirectory() &&
        (existsSync(join(root, d.name, 'poses.png')) || existsSync(join(root, d.name, 'visages.png')))
      )
        add(d.name, join(root, d.name));
  }
  if (existsSync(SOURCES))
    for (const d of readdirSync(SOURCES, { withFileTypes: true }))
      if (d.isDirectory()) add(d.name, join(SOURCES, d.name));
  return found;
}

/** Visages livrés d'un personnage (fichiers `head-*.webp` du dossier de sortie). */
function deliveredHeads(id: string): string[] {
  const dir = join(PUBLIC, id);
  return existsSync(dir)
    ? readdirSync(dir)
        .filter((f) => /^head-.+\.webp$/.test(f))
        .map((f) => f.replace(/\.webp$/, ''))
        .sort()
    : [];
}

interface Entry extends PoseSize {
  names: string[];
  heads: string[];
}

async function main() {
  const given = process.argv.slice(2);
  const sources = given.length ? new Map(given.map((d) => [basename(d), [d]])) : discover();
  const sizes: Record<string, Entry> = {};
  for (const [id, dirs] of sources) {
    const { size, names } = await importPoses(id, dirs);
    sizes[id] = { ...size, names, heads: deliveredHeads(id) };
    console.log(`${id} : ${names.length} poses de ${size.width}×${size.height}, ${sizes[id].heads.length} visages`);
  }
  // Le fichier généré garde les personnages déjà importés quand on n'en réimporte qu'un.
  const previous = existsSync(GENERATED) ? await readPrevious() : {};
  const all: Record<string, Entry> = { ...previous, ...sizes };
  const list = (xs: readonly string[]) => JSON.stringify(xs).replaceAll('"', "'");
  const body = Object.entries(all)
    .filter(([id]) => existsSync(join(PUBLIC, id)))
    .sort(([a], [b]) => a.localeCompare(b))
    .map(
      ([id, v]) =>
        `  '${id}': { width: ${v.width}, height: ${v.height}, body: ${v.body}, names: ${list(v.names)}, heads: ${list(v.heads)} },`,
    )
    .join('\n');
  writeFileSync(
    GENERATED,
    `// Fichier généré par scripts/assets/combat-poses.ts (pnpm --filter @epicademie/web assets:poses) : ne pas modifier.\n\n` +
      `/** Hauteur, en pixels, d'un personnage debout : échelle commune de toutes les poses. */\n` +
      `export const STAND_HEIGHT = ${STAND_HEIGHT};\n\n` +
      `/** Poses de combat de chaque personnage : taille commune des images (pieds au bas, corps sur l'axe), largeur du corps debout, poses et visages livrés. */\n` +
      `export const COMBAT_POSES: Readonly<\n  Record<string, { width: number; height: number; body: number; names: readonly string[]; heads: readonly string[] }>\n> = {\n${body}\n};\n`,
  );
}

async function readPrevious(): Promise<Record<string, Entry>> {
  const mod = (await import(`${GENERATED}?t=${Date.now()}`)) as {
    COMBAT_POSES: Record<string, Entry>;
  };
  return mod.COMBAT_POSES;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
