// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { commonFrame, findShapes, frameOf, groupByCell } from './combat-sprites.ts';

/** Image transparente 400 × 200 avec des rectangles opaques (x0, y0, x1, y1). */
function sheet(rects: readonly (readonly [number, number, number, number])[]) {
  const [width, height] = [400, 200];
  const data = Buffer.alloc(width * height * 4);
  for (const [x0, y0, x1, y1] of rects)
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) data.writeUInt32LE(0xff_ff_ff_ff, (y * width + x) * 4);
  return { data, width, height };
}

describe('découpe des planches de combat', () => {
  // Deux personnages de tailles différentes (cases irrégulières), un débris (étiquette) et un effet attaché à la case 2.
  const img = sheet([
    [20, 50, 59, 149], // personnage 1 : 40 × 100
    [250, 30, 329, 149], // personnage 2 : 80 × 120, plus large et plus haut
    [390, 5, 391, 6], // débris
    [335, 60, 360, 80], // effet de la case 2
  ]);

  it('détecte chaque forme et ignore les débris', () => {
    const { shapes } = findShapes(img);
    expect(shapes).toHaveLength(4);
    const cells = groupByCell(shapes, img.width, img.height, 2, 1);
    expect(cells[0]).toHaveLength(1);
    expect(cells[1]).toHaveLength(2); // le corps et son effet
  });

  it('le corps est la plus grande forme ; pieds = bas du corps, axe = son centre', () => {
    const cells = groupByCell(findShapes(img).shapes, img.width, img.height, 2, 1);
    const [a, b] = cells.map((c) => frameOf(c));
    expect(a?.feet).toBe(149);
    expect(a?.axis).toBeCloseTo(39.5, 1);
    expect(b?.feet).toBe(149);
    expect((b?.body.maxX ?? 0) - (b?.body.minX ?? 0) + 1).toBe(80);
    // La boîte de l'image 2 contient l'effet : il ne sera pas coupé.
    expect(b?.box.right).toBe(360);
  });

  it('toutes les images d’une animation partagent un même cadre qui contient tout, sans rien couper', () => {
    const frames = groupByCell(findShapes(img).shapes, img.width, img.height, 2, 1).map((c) => frameOf(c));
    const { halfWidth, above, below } = commonFrame(frames);
    for (const f of frames) {
      expect(f.axis - halfWidth).toBeLessThanOrEqual(f.box.left);
      expect(f.axis + halfWidth).toBeGreaterThanOrEqual(f.box.right);
      expect(f.feet - above).toBeLessThanOrEqual(f.box.top);
    }
    // Pieds toujours à la même distance du bas du cadre : toutes les animations posent sur le même sol.
    expect(below).toBe(8);
    expect(above).toBeGreaterThanOrEqual(120);
  });
});
