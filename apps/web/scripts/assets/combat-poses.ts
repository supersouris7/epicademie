/**
 * Poses de combat : import d'un dossier de poses d'un personnage (une image PNG par pose, fond transparent).
 *
 *   pnpm --filter @epicademie/web assets:poses [<dossier d'un personnage> …]
 *
 * Sans argument : tous les dossiers de `assets-src/poses/<personnage>/`. Dans chaque dossier :
 *   pose-attente.png (obligatoire : donne l'échelle), pose-attaque.png, pose-touche.png, pose-bouclier.png,
 *   pose-victoire.png, pose-ko.png, et les gestes de dialogue geste-<nom>.png (facultatifs).
 *
 * Format attendu de chaque image (voir docs/ASSETS-CHATGPT.md, « Poses de combat ») : PNG, fond transparent, personnage
 * entier, même échelle d'une pose à l'autre, pieds sur la même ligne, tourné vers la droite. Le script recadre et aligne :
 *  1. les formes (composantes d'opacité reliées) sont détectées, les débris ignorés ; la plus grande est le corps ;
 *  2. pieds = bas du corps, axe = centre de gravité du corps ;
 *  3. toutes les poses du personnage sont posées dans un cadre commun (le plus grand), pieds au bas, corps sur l'axe
 *     central : rien n'est coupé ;
 *  4. échelle : la hauteur du corps debout (pose-attente) devient STAND_HEIGHT pixels ;
 *  5. sorties : `public/assets/combat/<personnage>/<pose>.webp`, `src/design/combat-poses.generated.ts` (tailles) et
 *     une planche de contrôle `assets-src/controle/combat/<personnage>-poses.png` (ligne verte = pieds, trait rose = axe).
 */
import { existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const SOURCES = join(ROOT, 'assets-src/poses');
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

/** Importe un dossier de poses ; renvoie la taille commune des images produites et les noms des poses. */
export async function importPoses(id: string, dir: string): Promise<{ size: PoseSize; names: string[] }> {
  const files = readdirSync(dir)
    .filter((f) => /^(pose|geste)-[a-z0-9-]+\.png$/.test(f))
    .sort();
  if (!files.includes('pose-attente.png'))
    throw new Error(`${dir} : pose-attente.png est obligatoire (elle fixe l'échelle)`);
  const loaded = await Promise.all(files.map((f) => load(join(dir, f))));
  const stand = loaded.find((l) => l.name === 'pose-attente')?.pose.body;
  if (!stand) throw new Error('pose-attente introuvable');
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
  const body = Math.round((stand.maxX - stand.minX + 1) * scale);
  return { size: { width: fw, height: fh, body }, names: loaded.map((l) => l.name) };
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

async function main() {
  const given = process.argv.slice(2);
  const dirs = given.length
    ? given
    : readdirSync(SOURCES, { withFileTypes: true })
        .filter((d) => d.isDirectory())
        .map((d) => join(SOURCES, d.name));
  const sizes: Record<string, PoseSize & { names: string[] }> = {};
  for (const dir of dirs) {
    const id = basename(dir);
    const { size, names } = await importPoses(id, dir);
    sizes[id] = { ...size, names };
    console.log(`${id} : ${names.length} poses de ${size.width}×${size.height}`);
  }
  // Le fichier généré garde les personnages déjà importés quand on n'en réimporte qu'un.
  const previous = existsSync(GENERATED) ? await readPrevious() : {};
  const all = { ...previous, ...sizes };
  const body = Object.entries(all)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(
      ([id, v]) =>
        `  '${id}': { width: ${v.width}, height: ${v.height}, body: ${v.body}, names: ${JSON.stringify(v.names).replaceAll('"', "'")} },`,
    )
    .join('\n');
  writeFileSync(
    GENERATED,
    `// Fichier généré par scripts/assets/combat-poses.ts (pnpm --filter @epicademie/web assets:poses) : ne pas modifier.\n\n` +
      `/** Hauteur, en pixels, d'un personnage debout : échelle commune de toutes les poses. */\n` +
      `export const STAND_HEIGHT = ${STAND_HEIGHT};\n\n` +
      `/** Poses de combat de chaque personnage : taille commune des images (pieds au bas, corps sur l'axe), largeur du corps debout et poses livrées. */\n` +
      `export const COMBAT_POSES: Readonly<Record<string, { width: number; height: number; body: number; names: readonly string[] }>> = {\n${body}\n};\n`,
  );
}

async function readPrevious(): Promise<Record<string, PoseSize & { names: string[] }>> {
  const mod = (await import(`${GENERATED}?t=${Date.now()}`)) as {
    COMBAT_POSES: Record<string, PoseSize & { names: string[] }>;
  };
  return mod.COMBAT_POSES;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
