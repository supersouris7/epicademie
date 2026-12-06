// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { commonFrame, findShapes, poseOf, SHEET_FACES, SHEET_POSES, sliceSheet } from './combat-poses.ts';
import { cutBackdrop, hasAlpha } from './image.ts';

/** Image transparente 400 × 200 avec des rectangles opaques (x0, y0, x1, y1). */
function image(rects: readonly (readonly [number, number, number, number])[]) {
  const [width, height] = [400, 200];
  const data = Buffer.alloc(width * height * 4);
  for (const [x0, y0, x1, y1] of rects)
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) data.writeUInt32LE(0xff_ff_ff_ff, (y * width + x) * 4);
  return { data, width, height };
}

describe('import des poses de combat', () => {
  // Pose étroite et basse ; pose large et haute avec un effet détaché et un débris.
  const narrow = poseOf(findShapes(image([[20, 50, 59, 149]])).shapes);
  const wide = poseOf(
    findShapes(
      image([
        [250, 30, 329, 149], // corps : 80 × 120
        [335, 60, 360, 80], // effet attaché à la pose
        [390, 5, 391, 6], // débris
      ]),
    ).shapes,
  );

  it('le corps est la plus grande forme ; pieds = bas du corps, axe = son centre ; débris ignorés', () => {
    expect(narrow.feet).toBe(149);
    expect(narrow.axis).toBeCloseTo(39.5, 1);
    expect(wide.feet).toBe(149);
    expect(wide.body.maxX - wide.body.minX + 1).toBe(80);
    expect(wide.shapes).toHaveLength(2);
    // L'effet est gardé : la boîte de la pose l'inclut, il ne sera pas coupé.
    expect(wide.box.right).toBe(360);
  });

  it('toutes les poses d’un personnage partagent un cadre qui les contient sans rien couper, pieds au même niveau', () => {
    const { halfWidth, above, below } = commonFrame([narrow, wide]);
    for (const p of [narrow, wide]) {
      expect(p.axis - halfWidth).toBeLessThanOrEqual(p.box.left);
      expect(p.axis + halfWidth).toBeGreaterThanOrEqual(p.box.right);
      expect(p.feet - above).toBeLessThanOrEqual(p.box.top);
    }
    expect(below).toBe(8);
    expect(above).toBeGreaterThanOrEqual(120);
  });
});

describe('planches du client', () => {
  it('seize cases de poses (garde d’abord) et douze visages, dans l’ordre annoncé', () => {
    expect(SHEET_POSES).toHaveLength(16);
    expect(SHEET_POSES.slice(0, 7)).toEqual([
      'pose-attente',
      'pose-course',
      'pose-attaque',
      'pose-touche',
      'pose-bouclier',
      'pose-victoire',
      'pose-ko',
    ]);
    expect(SHEET_POSES.slice(7).every((n) => n.startsWith('geste-'))).toBe(true);
    expect(SHEET_FACES).toHaveLength(12);
  });

  it('chaque personnage est rangé dans la case où est son centre, même s’il déborde sur la voisine', () => {
    // Grille 2 × 1 sur 400 × 200 : le 2e personnage a un bras qui passe dans la case 1, son centre reste dans la case 2.
    const img = image([
      [20, 50, 59, 149],
      [190, 100, 230, 110], // bras du personnage 2, à cheval sur la limite
      [230, 30, 309, 149],
    ]);
    const poses = sliceSheet(findShapes(img).shapes, img.width, img.height, 2, 1);
    expect(poses).toHaveLength(2);
    expect(poses[0]?.body.maxX).toBe(59);
    expect(poses[1]?.body.maxX).toBe(309);
  });

  it('une case vide est signalée', () => {
    const img = image([[20, 50, 59, 149]]);
    expect(() => sliceSheet(findShapes(img).shapes, img.width, img.height, 2, 1)).toThrow(/case 2 vide/);
  });
});

describe('détourage d’une planche à fond opaque', () => {
  /** 160 × 60, grille 2 × 1 : dégradé doux brun, deux personnages au contour noir, centre violet sombre, un éclair blanc. */
  function sheet() {
    const [width, height] = [160, 60];
    const data = Buffer.alloc(width * height * 4);
    const set = (x: number, y: number, r: number, g: number, b: number) =>
      data.set([r, g, b, 255], (y * width + x) * 4);
    for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) set(x, y, 70 + Math.floor(x / 8), 50, 60);
    for (const x0 of [10, 100]) {
      for (let y = 10; y < 50; y++) for (let x = x0; x < x0 + 30; x++) set(x, y, 5, 5, 5); // contour noir
      for (let y = 13; y < 47; y++) for (let x = x0 + 3; x < x0 + 27; x++) set(x, y, 40, 20, 60); // violet sombre à l'intérieur
    }
    for (let x = 140; x < 152; x++) set(x, 30, 255, 255, 255); // éclair détaché mais proche
    return { data, width, height };
  }
  const alpha = (img: { data: Uint8Array | Buffer; width: number }, x: number, y: number) =>
    img.data[(y * img.width + x) * 4 + 3];

  it('retire le fond, garde le personnage (intérieur sombre compris) et l’éclair', () => {
    const src = sheet();
    expect(hasAlpha(src)).toBe(false);
    const out = cutBackdrop(src, 2, 1);
    expect(alpha(out, 2, 2)).toBe(0);
    expect(alpha(out, 60, 30)).toBe(0);
    expect(alpha(out, 25, 30)).toBe(255); // intérieur violet sombre
    expect(alpha(out, 11, 30)).toBeGreaterThan(0); // contour
    expect(alpha(out, 145, 30)).toBeGreaterThan(0); // éclair
    expect(hasAlpha(out)).toBe(true);
  });

  it('adoucit le contour et retire les taches isolées loin du personnage', () => {
    const src = sheet();
    for (let y = 2; y < 6; y++) for (let x = 71; x < 75; x++) src.data.set([5, 5, 5, 255], (y * src.width + x) * 4); // tache sombre isolée
    const out = cutBackdrop(src, 2, 1);
    expect(alpha(out, 72, 3)).toBe(0);
    expect(alpha(out, 10, 30)).toBeLessThan(255); // bord adouci
    expect(alpha(out, 10, 30)).toBeGreaterThan(0);
  });
});
