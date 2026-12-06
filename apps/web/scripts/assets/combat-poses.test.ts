// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { commonFrame, findShapes, poseOf } from './combat-poses.ts';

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
