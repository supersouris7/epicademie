// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { commonFrame, findShapes, poseOf, SHEET_FACES, SHEET_POSES, sliceSheet } from './combat-poses.ts';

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
